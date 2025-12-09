module bid_arena::escrow {
    use sui::object::{Self, UID, ID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::balance::{Self, Balance};
    use std::option::{Self, Option};

    /// Error codes
    const EWrongOwner: u64 = 0;
    const EItemAlreadyReleased: u64 = 1;

    /// EscrowedItem holds a generic object T.
    struct EscrowedItem<T: key + store> has key, store {
        id: UID,
        creator: address,
        item: Option<T>,
    }

    /// EscrowedFunds holds SUI or other Coins.
    struct EscrowedFunds<phantom T> has key, store {
        id: UID,
        bidder: address,
        balance: Balance<T>,
    }

    // --- Functions ---

    /// Lock an item into escrow.
    public fun lock_item<T: key + store>(
        item: T,
        ctx: &mut TxContext
    ): ID {
        let id = object::new(ctx);
        let escrow_id = object::uid_to_inner(&id);
        let escrow = EscrowedItem {
            id,
            creator: tx_context::sender(ctx),
            item: option::some(item),
        };
        transfer::share_object(escrow);
        escrow_id
    }

    /// Lock funds into escrow.
    public fun lock_funds<T>(
        payment: Coin<T>,
        ctx: &mut TxContext
    ): ID {
        let id = object::new(ctx);
        let escrow_id = object::uid_to_inner(&id);
        let funds = EscrowedFunds {
            id,
            bidder: tx_context::sender(ctx),
            balance: coin::into_balance(payment),
        };
        transfer::share_object(funds);
        escrow_id
    }

    /// Release item to a recipient.
    public fun release_item<T: key + store>(
        escrow: &mut EscrowedItem<T>,
        recipient: address,
        _ctx: &mut TxContext
    ) {
        assert!(option::is_some(&escrow.item), EItemAlreadyReleased);
        let item = option::extract(&mut escrow.item);
        transfer::public_transfer(item, recipient);
    }

    /// Release funds to a recipient.
    public fun release_funds<T>(
        escrow: &mut EscrowedFunds<T>,
        recipient: address,
        ctx: &mut TxContext
    ) {
        let amount = balance::value(&escrow.balance);
        let cash = coin::take(&mut escrow.balance, amount, ctx);
        transfer::public_transfer(cash, recipient);
    }

    /// Refund funds to the original bidder.
    public fun refund_funds<T>(
        escrow: &mut EscrowedFunds<T>,
        ctx: &mut TxContext
    ) {
        let bidder = escrow.bidder;
        release_funds(escrow, bidder, ctx);
    }
}
