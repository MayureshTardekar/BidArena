module bid_arena::auction_factory {
    use sui::object::{Self, UID, ID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::clock::{Clock};
    use sui::event;
    use std::vector;
    
    use bid_arena::english_auction;

    /// Registry to track all legitimate auctions created through this platform
    struct AuctionRegistry has key, store {
        id: UID,
        english_auctions: vector<ID>,
    }

    /// Events
    struct AuctionRegistered has copy, drop {
        auction_id: ID,
        auction_type: u8, // 0 = English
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
        let auction_id = english_auction::create_auction_return_id(
            item,
            start_price,
            min_bid_increment,
            duration_ms,
            clock,
            ctx
        );

        vector::push_back(&mut registry.english_auctions, auction_id);

        event::emit(AuctionRegistered {
            auction_id,
            auction_type: 0,
            creator: tx_context::sender(ctx),
        });
    }
}
