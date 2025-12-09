module bid_arena::auction_factory {
    use sui::object::{Self, UID, ID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::clock::{Clock};
    use sui::event;
    use std::vector;
    
    use bid_arena::english_auction;

    /// Error codes
    const EVersionMismatch: u64 = 0;

    /// Registry to track all legitimate auctions created through this platform
    struct AuctionRegistry has key, store {
        id: UID,
        english_auctions: vector<ID>,
        // dutch_auctions: vector<ID>,
        // sealed_auctions: vector<ID>,
    }

    /// Events
    struct AuctionRegistered has copy, drop {
        auction_id: ID,
        auction_type: u8, // 0 = English, 1 = Dutch, 2 = Sealed
        creator: address,
    }

    fun init(ctx: &mut TxContext) {
        let registry = AuctionRegistry {
            id: object::new(ctx),
            english_auctions: vector::empty(),
        };
        transfer::share_object(registry);
    }

    /// Create and register an English Auction
    public entry fun create_english_auction<T: key + store>(
        registry: &mut AuctionRegistry,
        item: T,
        start_price: u64,
        min_bid_increment: u64,
        duration_ms: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        // 1. Create the auction using the core module
        // Note: We need english_auction::create_auction to return the ID or we need to predict it.
        // But english_auction::create_auction is currently `entry` and returns nothing (it shares the object).
        // 
        // PROBLEM: If `english_auction::create_auction` shares the object, we can't get its ID easily here 
        // to add to the registry unless we modify `english_auction` to return the ID (and not be entry, or be public).
        //
        // FIX: I will modify `english_auction.move` to make `create_auction` return the `ID` and be `public`.
        // I will add a separate `entry` wrapper in `english_auction` or just let the Factory be the main entry.
        //
        // For now, let's assume I'll update `english_auction` first.
        
        let auction_id = english_auction::create_auction_return_id(
            item,
            start_price,
            min_bid_increment,
            duration_ms,
            clock,
            ctx
        );

        // 2. Register it
        vector::push_back(&mut registry.english_auctions, auction_id);

        // 3. Emit Factory Event
        event::emit(AuctionRegistered {
            auction_id,
            auction_type: 0,
            creator: tx_context::sender(ctx),
        });
    }
}
