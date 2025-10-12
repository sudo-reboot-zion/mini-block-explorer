;; Badge System Contract
;; This contract manages on-chain reputation badges

;; Contract version
(define-constant CONTRACT-VERSION u1)

;; Badge IDs
(define-constant BADGE-FIRST-TRANSACTION "first-tx")
(define-constant BADGE-ACTIVE-USER "active-user")
(define-constant BADGE-POWER-USER "power-user")

;; Badge metadata storage
(define-map badge-metadata
    (string-ascii 20)
    {
        name: (string-ascii 50),
        description: (string-ascii 200),
        requirement: uint
    }
)

;; Store badges earned by each user
(define-map user-badges
    principal
    (list 20 (string-ascii 20))
)

;; Track user statistics
(define-map user-stats
    principal
    {
        transaction-count: uint,
        last-updated: uint 
    }
)

;; Error codes
(define-constant ERR-NOT-AUTHORIZED (err u100))
(define-constant ERR-BADGE-NOT-FOUND (err u101))
(define-constant ERR-ALREADY-CLAIMED (err u102))
(define-constant ERR-NOT-ELIGIBLE (err u103))
(define-constant ERR-INVALID-STATS (err u104))

;; Helper function to get badge data directly (since we can't pre-populate)
(define-read-only (get-badge-info (badge-id (string-ascii 20)))
    (if (is-eq badge-id BADGE-FIRST-TRANSACTION)
        (some {
            name: "First Steps",
            description: "Made your first transaction on Stacks",
            requirement: u1
        })
        (if (is-eq badge-id BADGE-ACTIVE-USER)
            (some {
                name: "Active User",
                description: "Completed 10 transactions on Stacks",
                requirement: u10
            })
            (if (is-eq badge-id BADGE-POWER-USER)
                (some {
                    name: "Power User",
                    description: "Completed 50 transactions on Stacks",
                    requirement: u50
                })
                none
            )
        )
    )
)

;; Check if user has already earned a specific badge
(define-read-only (has-badge (user principal) (badge-id (string-ascii 20)))
    (match (map-get? user-badges user)
        badges (is-some (index-of badges badge-id))
        false
    )
)

;; Get all badges earned by a user
(define-read-only (get-user-badges (user principal))
    (default-to (list) (map-get? user-badges user))
)

;; Get user statistics
(define-read-only (get-user-stats (user principal))
    (default-to
        {transaction-count: u0, last-updated: u0}
        (map-get? user-stats user)
    )
)

;; Update user statistics
(define-public (update-user-stats (tx-count uint))
    (begin 
        (asserts! (> tx-count u0) ERR-INVALID-STATS)
        
        (ok (map-set user-stats tx-sender
            {
                transaction-count: tx-count,
                last-updated: stacks-block-height
            }
        ))
    )
)

;; Claim badge
(define-public (claim-badge (badge-id (string-ascii 20)))
    (let
        (
            (user tx-sender)
            (badge-info-data (unwrap! (get-badge-info badge-id) ERR-BADGE-NOT-FOUND))
            (user-stats-data (unwrap! (map-get? user-stats user) ERR-INVALID-STATS))
            (current-badges (default-to (list) (map-get? user-badges user)))
        )
        
        ;; Check if already claimed
        (asserts! (not (has-badge user badge-id)) ERR-ALREADY-CLAIMED)
        
        ;; Check if eligible
        (asserts! (>= (get transaction-count user-stats-data) (get requirement badge-info-data)) ERR-NOT-ELIGIBLE)
        
        ;; Award the badge
        (ok (map-set user-badges user (unwrap-panic (as-max-len? (append current-badges badge-id) u20))))
    )
)

;; Check eligibility for a specific badge
(define-read-only (is-eligible (user principal) (badge-id (string-ascii 20)))
    (match (get-badge-info badge-id)
        badge-data
        (match (map-get? user-stats user)
            stats
            (and 
                (>= (get transaction-count stats) (get requirement badge-data))
                (not (has-badge user badge-id))
            )
            false
        )
        false
    )
)