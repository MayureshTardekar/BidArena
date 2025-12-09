module bid_arena::english_auction {
    use sui::object::{Self, UID, ID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::balance::{Self, Balance};
    use sui::sui::SUI;
    use sui::clock::{Self, Clock};
    use sui::event;
    use bid_arena::escrow::{Self};

    /// Error codes
    const EAuctionsEnded: u64 = 0;
    const EAuctionsNotStarted: u64 = 1;
    const EAuctionsStillActive: u64 = 2;
    const EBidTooLow: u64 = 3;
    const EWrongItem: u64 = 4;

    struct EnglishAuction<phantom T> has key, store {
        id: UID,
        seller: address,
        escrow_item_id: ID,
        
        start_price: u64,
        min_bid_increment: u64,
        start_time: u64,
        end_time: u64,
        
        // Current State
        current_bid: u64, // The "Display Price"
        current_bidder: address,
        
        // Funds
        // We hold the *entire* max_bid of the current bidder here.
        locked_balance: Balance<SUI>, 
    }

    // --- Events ---
    struct AuctionCreated has copy, drop {
        auction_id: ID,
        seller: address,
    }

    struct BidPlaced has copy, drop {
        auction_id: ID,
        bidder: address,
        amount: u64, // The nominal bid amount
        is_proxy: bool,
    }

    struct Outbid has copy, drop {
        auction_id: ID,
        bidder: address,
        refund_amount: u64,
    }

    // --- Functions ---

    public fun create_auction_return_id<T: key + store>(
        item: T,
        start_price: u64,
        min_bid_increment: u64,
        duration_ms: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ): ID {
        let seller = tx_context::sender(ctx);
        let escrow_id = escrow::lock_item(item, ctx);
        let start_time = clock::timestamp_ms(clock);

        let auction = EnglishAuction<T> {
            id: object::new(ctx),
            seller,
            escrow_item_id: escrow_id,
            start_price,
            min_bid_increment,
            start_time,
            end_time: start_time + duration_ms,
            current_bid: 0,
            current_bidder: @0x0,
            locked_balance: balance::zero(),
        };

        let auction_id = object::uid_to_inner(&auction.id);

        event::emit(AuctionCreated {
            auction_id,
            seller,
        });

        transfer::share_object(auction);
        auction_id
    }

    public entry fun create_auction<T: key + store>(
        item: T,
        start_price: u64,
        min_bid_increment: u64,
        duration_ms: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        create_auction_return_id(item, start_price, min_bid_increment, duration_ms, clock, ctx);
    }

    public entry fun place_bid<T>(
        auction: &mut EnglishAuction<T>,
        payment: Coin<SUI>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let now = clock::timestamp_ms(clock);
        assert!(now >= auction.start_time, EAuctionsNotStarted);
        assert!(now < auction.end_time, EAuctionsEnded);

        let payment_value = coin::value(&payment);
        let sender = tx_context::sender(ctx);

        // Calculate minimum required nominal bid
        let min_next_bid = if (auction.current_bid == 0) {
            auction.start_price
        } else {
            auction.current_bid + auction.min_bid_increment
        };

        // Case 1: First Bidder
        if (auction.current_bidder == @0x0) {
            assert!(payment_value >= min_next_bid, EBidTooLow);
            
            // Lock funds
            coin::put(&mut auction.locked_balance, payment);
            auction.current_bid = min_next_bid; // Price is min required, but they might have locked more (Proxy)
            auction.current_bidder = sender;
            
            event::emit(BidPlaced { auction_id: object::uid_to_inner(&auction.id), bidder: sender, amount: min_next_bid, is_proxy: payment_value > min_next_bid });
            return
        };

        // Case 2: Challenger vs Current Bidder
        let current_bidder_max = balance::value(&auction.locked_balance);
        
        if (payment_value > current_bidder_max) {
            // --- Challenger Wins ---
            
            // 1. Determine new nominal price
            let new_price = current_bidder_max + auction.min_bid_increment;
            let final_price = if (new_price > payment_value) { payment_value } else { new_price };

            // 2. Refund old bidder
            let old_bidder = auction.current_bidder;
            let refund = coin::take(&mut auction.locked_balance, current_bidder_max, ctx);
            transfer::public_transfer(refund, old_bidder);
            event::emit(Outbid { auction_id: object::uid_to_inner(&auction.id), bidder: old_bidder, refund_amount: current_bidder_max });

            // 3. Update State
            coin::put(&mut auction.locked_balance, payment);
            auction.current_bid = final_price;
            auction.current_bidder = sender;

            event::emit(BidPlaced { auction_id: object::uid_to_inner(&auction.id), bidder: sender, amount: final_price, is_proxy: true });

        } else {
            // --- Current Bidder Defends ---
            
            // 1. Determine new nominal price
            let new_price = payment_value + auction.min_bid_increment;
            let final_price = if (new_price > current_bidder_max) { current_bidder_max } else { new_price };
            
            // 2. Update Price only
            auction.current_bid = final_price;
            
            // 3. Refund Challenger immediately
            transfer::public_transfer(payment, sender);
            
            event::emit(BidPlaced { auction_id: object::uid_to_inner(&auction.id), bidder: auction.current_bidder, amount: final_price, is_proxy: true });
        }
    }

    /// Settle the auction.
    public entry fun settle<T: key + store>(
        auction: &mut EnglishAuction<T>,
        escrow_item: &mut bid_arena::escrow::EscrowedItem<T>, 
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let now = clock::timestamp_ms(clock);
        assert!(now >= auction.end_time, EAuctionsStillActive);
        assert!(auction.escrow_item_id == object::uid_to_inner(&escrow_item.id), EWrongItem);

        if (auction.current_bidder != @0x0) {
            // Winner exists
            let winner = auction.current_bidder;
            let total_funds = balance::value(&auction.locked_balance);
            let final_price = auction.current_bid;
            
            // 1. Pay Seller
            let payment = coin::take(&mut auction.locked_balance, final_price, ctx);
            transfer::public_transfer(payment, auction.seller);
            
            // 2. Refund Surplus to Winner (Proxy difference)
            if (total_funds > final_price) {
                let surplus = coin::take(&mut auction.locked_balance, total_funds - final_price, ctx);
                transfer::public_transfer(surplus, winner);
            };

            // 3. Release Item to Winner
            bid_arena::escrow::release_item(escrow_item, winner, ctx);
        } else {
            // No bids - Return item to seller
            bid_arena::escrow::release_item(escrow_item, auction.seller, ctx);
        };
    }
}
