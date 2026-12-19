# ClearFlow Database Data Dictionary (PB-38)

> Generated directly from `server/src/config/schema.sql` (which incorporates `001_field_team_registration_approval.sql` and `004_work_order_statuses.sql`).

## Summary Counts
- **Tables:** 18
- **Columns:** 255
- **Foreign Keys:** 32
- **Migrations:** `001_field_team_registration_approval.sql`, `004_work_order_statuses.sql`

| Table | Columns | Primary Key | Foreign Keys |
|---|---:|---|---:|
| `users` | 39 | `id` | 1 |
| `service_categories` | 9 | `id` | 0 |
| `field_teams` | 12 | `id` | 1 |
| `field_team_members` | 2 | `team_id`, `user_id` | 2 |
| `work_orders` | 44 | `id` | 3 |
| `assignments` | 11 | `id` | 3 |
| `invoices` | 15 | `id` | 2 |
| `notifications` | 12 | `id` | 2 |
| `chat_messages` | 7 | `id` | 2 |
| `gps_logs` | 7 | `id` | 2 |
| `marketplace_offers` | 20 | `id` | 3 |
| `field_member_wallets` | 14 | `id` | 1 |
| `wallet_transactions` | 11 | `id` | 2 |
| `points_transactions` | 9 | `id` | 2 |
| `bonus_rewards` | 9 | `id` | 2 |
| `ratings` | 7 | `id` | 3 |
| `settings` | 13 | `id` | 0 |
| `ai_verification_logs` | 14 | `id` | 1 |

## `users`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `name` | `TEXT` | NO | `—` | — | — |
| `email` | `TEXT` | NO | `—` | UK | — |
| `password_hash` | `TEXT` | NO | `—` | — | — |
| `role` | `TEXT` | NO | `—` | — | `role IN ('Client', 'FieldTeam', 'Admin')` |
| `phone` | `TEXT` | NO | `''` | — | — |
| `is_verified` | `BOOLEAN` | YES | `false` | — | — |
| `is_active` | `BOOLEAN` | YES | `true` | — | — |
| `cnic` | `TEXT` | YES | `''` | — | — |
| `cnic_verified` | `BOOLEAN` | YES | `false` | — | — |
| `verification_status` | `TEXT` | YES | `'None'` | — | — |
| `registration_status` | `TEXT` | NO | `'approved'` | — | `registration_status IN ('pending','approved','rejected')` |
| `rejection_reason` | `TEXT` | YES | `''` | — | — |
| `reviewed_by` | `UUID` | YES | `—` | FK -> users.id | — |
| `reviewed_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `cnic_gender` | `TEXT` | YES | `''` | — | — |
| `cnic_front_path` | `TEXT` | YES | `''` | — | — |
| `cnic_back_path` | `TEXT` | YES | `''` | — | — |
| `profile_photo_path` | `TEXT` | YES | `''` | — | — |
| `emergency_contact_name` | `TEXT` | YES | `''` | — | — |
| `emergency_contact_phone` | `TEXT` | YES | `''` | — | — |
| `applicant_note` | `TEXT` | YES | `''` | — | — |
| `consent_accepted` | `BOOLEAN` | YES | `false` | — | — |
| `address` | `TEXT` | YES | `''` | — | — |
| `city` | `TEXT` | YES | `''` | — | — |
| `service_categories` | `TEXT[]` | YES | `'{}'` | — | — |
| `experience_years` | `TEXT` | YES | `''` | — | — |
| `failed_login_attempts` | `INTEGER` | YES | `0` | — | — |
| `account_locked_until` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `verification_token` | `TEXT` | YES | `—` | — | — |
| `verification_token_expiry` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `verification_code` | `TEXT` | YES | `—` | — | — |
| `verification_code_expiry` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `reset_password_token` | `TEXT` | YES | `—` | — | — |
| `reset_password_expiry` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `reset_password_code` | `TEXT` | YES | `—` | — | — |
| `reset_password_code_expiry` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `service_categories`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `name` | `TEXT` | NO | `—` | UK | — |
| `description` | `TEXT` | NO | `—` | — | — |
| `is_paid` | `BOOLEAN` | YES | `false` | — | — |
| `is_waste` | `BOOLEAN` | YES | `false` | — | — |
| `icon_url` | `TEXT` | YES | `—` | — | — |
| `base_price` | `NUMERIC` | YES | `0` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `field_teams`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `name` | `TEXT` | NO | `—` | — | — |
| `category_id` | `UUID` | YES | `—` | FK -> service_categories.id | — |
| `zone_lat` | `NUMERIC` | NO | `—` | — | — |
| `zone_lng` | `NUMERIC` | NO | `—` | — | — |
| `zone_radius_km` | `NUMERIC` | YES | `10` | — | — |
| `is_active` | `BOOLEAN` | YES | `true` | — | — |
| `average_rating` | `NUMERIC` | YES | `0` | — | — |
| `total_jobs_completed` | `INTEGER` | YES | `0` | — | — |
| `active_order_count` | `INTEGER` | YES | `0` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `field_team_members`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `team_id` | `UUID` | YES | `—` | FK -> field_teams.id, PK | — |
| `user_id` | `UUID` | YES | `—` | FK -> users.id, PK | — |

## `work_orders`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_code` | `TEXT` | NO | `—` | UK | — |
| `title` | `TEXT` | YES | `—` | — | — |
| `client_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `team_id` | `UUID` | YES | `—` | FK -> field_teams.id | — |
| `category_id` | `UUID` | NO | `—` | FK -> service_categories.id | — |
| `status` | `TEXT` | YES | `'Open'` | — | `status IN ('Open','Assigned','InProgress','PendingReview','Closed','Flagged','Cancelled')` |
| `location_address` | `TEXT` | NO | `—` | — | — |
| `location_lat` | `NUMERIC` | NO | `—` | — | — |
| `location_lng` | `NUMERIC` | NO | `—` | — | — |
| `description` | `TEXT` | NO | `—` | — | — |
| `urgency` | `TEXT` | NO | `—` | — | `urgency IN ('Low','Medium','High')` |
| `preferred_time` | `TEXT` | YES | `—` | — | — |
| `before_image_url` | `TEXT` | YES | `—` | — | — |
| `after_image_url` | `TEXT` | YES | `—` | — | — |
| `before_images` | `TEXT[]` | YES | `'{}'` | — | — |
| `after_images` | `TEXT[]` | YES | `'{}'` | — | — |
| `client_feedback` | `JSONB` | YES | `—` | — | — |
| `admin_inspection` | `JSONB` | YES | `—` | — | — |
| `progress_percentage` | `INTEGER` | YES | `0` | — | — |
| `progress_stage` | `TEXT` | YES | `'Work Not Started'` | — | — |
| `budget` | `NUMERIC` | YES | `—` | — | — |
| `marketplace_status` | `TEXT` | YES | `'Draft'` | — | `marketplace_status IN ('Draft','Bidding','Assigned','InProgress','Completed','Settled','Cancelled')` |
| `tracking_stage` | `TEXT` | YES | `'RequestCreated'` | — | — |
| `selected_offer_id` | `UUID` | YES | `—` | — | — |
| `offers_count` | `INTEGER` | YES | `0` | — | — |
| `settlement_details` | `JSONB` | YES | `—` | — | — |
| `cancellation_reason` | `TEXT` | YES | `—` | — | — |
| `is_waste_category` | `BOOLEAN` | YES | `false` | — | — |
| `waste_type` | `TEXT` | YES | `—` | — | — |
| `waste_quantity_kg` | `NUMERIC` | YES | `—` | — | — |
| `is_accepted` | `BOOLEAN` | YES | `false` | — | — |
| `accepted_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `accepted_by` | `TEXT` | YES | `—` | — | — |
| `rejection_reason` | `TEXT` | YES | `—` | — | — |
| `ai_confidence_score` | `NUMERIC` | YES | `—` | — | — |
| `ai_result` | `TEXT` | YES | `—` | — | — |
| `ai_verification_details` | `JSONB` | YES | `—` | — | — |
| `pdf_report_url` | `TEXT` | YES | `—` | — | — |
| `assigned_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `started_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `closed_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `assignments`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_id` | `UUID` | NO | `—` | UK, FK -> work_orders.id | — |
| `team_id` | `UUID` | NO | `—` | FK -> field_teams.id | — |
| `method` | `TEXT` | NO | `—` | — | `method IN ('Auto','Manual')` |
| `proximity_score` | `NUMERIC` | YES | `—` | — | — |
| `workload_score` | `NUMERIC` | YES | `—` | — | — |
| `rating_score` | `NUMERIC` | YES | `—` | — | — |
| `composite_score` | `NUMERIC` | YES | `—` | — | — |
| `overridden_by` | `UUID` | YES | `—` | FK -> users.id | — |
| `override_reason` | `TEXT` | YES | `—` | — | — |
| `assigned_at` | `TIMESTAMPTZ` | NO | `NOW()` | — | — |

## `invoices`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_id` | `UUID` | NO | `—` | UK, FK -> work_orders.id | — |
| `client_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `invoice_code` | `TEXT` | NO | `—` | UK | — |
| `amount` | `NUMERIC` | NO | `—` | — | — |
| `subtotal` | `NUMERIC` | YES | `—` | — | — |
| `tax` | `NUMERIC` | YES | `0` | — | — |
| `currency` | `TEXT` | YES | `'PKR'` | — | — |
| `status` | `TEXT` | YES | `'Issued'` | — | `status IN ('Issued','Paid','Cancelled')` |
| `items` | `JSONB` | YES | `—` | — | — |
| `pdf_url` | `TEXT` | YES | `—` | — | — |
| `issued_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `paid_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `notifications`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `user_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `work_order_id` | `UUID` | YES | `—` | FK -> work_orders.id | — |
| `type` | `TEXT` | NO | `—` | — | — |
| `title` | `TEXT` | NO | `—` | — | — |
| `message` | `TEXT` | NO | `—` | — | — |
| `is_read` | `BOOLEAN` | YES | `false` | — | — |
| `channel` | `TEXT` | YES | `'Both'` | — | `channel IN ('Push','Email','Both')` |
| `delivery_status` | `TEXT` | YES | `'Delivered'` | — | `delivery_status IN ('Pending','Delivered','Failed')` |
| `retry_count` | `INTEGER` | YES | `0` | — | — |
| `metadata` | `JSONB` | YES | `'{}'` | — | — |
| `sent_at` | `TIMESTAMPTZ` | NO | `NOW()` | — | — |

## `chat_messages`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_id` | `UUID` | NO | `—` | FK -> work_orders.id | — |
| `sender_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `sender_role` | `TEXT` | NO | `—` | — | `sender_role IN ('Client','FieldTeam','Admin')` |
| `message` | `TEXT` | NO | `—` | — | — |
| `is_read` | `BOOLEAN` | YES | `false` | — | — |
| `sent_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `gps_logs`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `team_id` | `UUID` | NO | `—` | FK -> field_teams.id | — |
| `work_order_id` | `UUID` | YES | `—` | FK -> work_orders.id | — |
| `lat` | `NUMERIC` | NO | `—` | — | — |
| `lng` | `NUMERIC` | NO | `—` | — | — |
| `accuracy_meters` | `NUMERIC` | YES | `—` | — | — |
| `recorded_at` | `TIMESTAMPTZ` | NO | `—` | — | — |

## `marketplace_offers`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_id` | `UUID` | NO | `—` | FK -> work_orders.id | — |
| `technician_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `team_id` | `UUID` | YES | `—` | FK -> field_teams.id | — |
| `technician_name` | `TEXT` | NO | `—` | — | — |
| `technician_phone` | `TEXT` | YES | `—` | — | — |
| `technician_rating` | `NUMERIC` | YES | `5.0` | — | — |
| `technician_jobs_completed` | `INTEGER` | YES | `0` | — | — |
| `offer_price` | `NUMERIC` | NO | `—` | — | — |
| `proposed_eta_minutes` | `INTEGER` | YES | `15` | — | — |
| `distance_km` | `NUMERIC` | YES | `1.5` | — | — |
| `message` | `TEXT` | YES | `—` | — | — |
| `counter_price` | `NUMERIC` | YES | `—` | — | — |
| `counter_message` | `TEXT` | YES | `—` | — | — |
| `status` | `TEXT` | YES | `'Pending'` | — | `status IN ('Pending','Accepted','Rejected','Countered','Cancelled')` |
| `points_committed` | `INTEGER` | YES | `15` | — | — |
| `accepted_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `rejected_at` | `TIMESTAMPTZ` | YES | `—` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `field_member_wallets`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `user_id` | `UUID` | NO | `—` | UK, FK -> users.id | — |
| `points_balance` | `NUMERIC` | YES | `50` | — | — |
| `is_available_online` | `BOOLEAN` | YES | `true` | — | — |
| `wallet_balance` | `NUMERIC` | YES | `0.0` | — | — |
| `pending_balance` | `NUMERIC` | YES | `0` | — | — |
| `withdrawable_balance` | `NUMERIC` | YES | `0.0` | — | — |
| `total_earnings` | `NUMERIC` | YES | `0.0` | — | — |
| `total_commission_paid` | `NUMERIC` | YES | `0.0` | — | — |
| `search_radius_km` | `NUMERIC` | YES | `15` | — | — |
| `current_lat` | `NUMERIC` | YES | `31.4697` | — | — |
| `current_lng` | `NUMERIC` | YES | `74.2728` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `wallet_transactions`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `user_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `work_order_id` | `UUID` | YES | `—` | FK -> work_orders.id | — |
| `type` | `TEXT` | NO | `—` | — | `type IN ('JobEarning','AdminCommission','BonusReward','Withdrawal','WithdrawalRefund','Adjustment')` |
| `amount` | `NUMERIC` | NO | `—` | — | — |
| `balance_after` | `NUMERIC` | NO | `—` | — | — |
| `status` | `TEXT` | YES | `'Completed'` | — | `status IN ('Pending','Completed','Rejected')` |
| `withdrawal_details` | `JSONB` | YES | `—` | — | — |
| `description` | `TEXT` | NO | `—` | — | — |
| `metadata` | `JSONB` | YES | `'{}'` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `points_transactions`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `user_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `work_order_id` | `UUID` | YES | `—` | FK -> work_orders.id | — |
| `type` | `TEXT` | NO | `—` | — | `type IN ('InitialGrant','JobWonDeduction','JobCancellationRefund','BonusReward','AdminAdjustment')` |
| `points_change` | `INTEGER` | NO | `—` | — | — |
| `balance_after` | `INTEGER` | NO | `—` | — | — |
| `reason` | `TEXT` | NO | `—` | — | — |
| `metadata` | `JSONB` | YES | `'{}'` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `bonus_rewards`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `user_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `work_order_id` | `UUID` | YES | `—` | FK -> work_orders.id | — |
| `bonus_type` | `TEXT` | NO | `—` | — | `bonus_type IN ('HighRating','AiQuality','Punctuality','DailyMilestone','WeeklyMilestone')` |
| `amount_cash` | `NUMERIC` | YES | `0` | — | — |
| `points_awarded` | `INTEGER` | YES | `0` | — | — |
| `idempotency_key` | `TEXT` | NO | `—` | UK | — |
| `reason` | `TEXT` | NO | `—` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `ratings`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_id` | `UUID` | NO | `—` | UK, FK -> work_orders.id | — |
| `client_id` | `UUID` | NO | `—` | FK -> users.id | — |
| `team_id` | `UUID` | NO | `—` | FK -> field_teams.id | — |
| `stars` | `INTEGER` | NO | `—` | — | `stars >= 1 AND stars <= 5` |
| `comment` | `TEXT` | YES | `—` | — | — |
| `rated_at` | `TIMESTAMPTZ` | NO | `—` | — | — |

## `settings`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `ai_confidence_threshold` | `NUMERIC` | YES | `0.75` | — | — |
| `gps_interval_seconds` | `INTEGER` | YES | `30` | — | — |
| `max_active_orders_per_team` | `INTEGER` | YES | `5` | — | — |
| `max_failed_login_attempts` | `INTEGER` | YES | `5` | — | — |
| `default_currency` | `TEXT` | YES | `'PKR'` | — | — |
| `sla_target_hours` | `INTEGER` | YES | `4` | — | — |
| `auto_dispatch_enabled` | `BOOLEAN` | YES | `true` | — | — |
| `smtp_host` | `TEXT` | YES | `—` | — | — |
| `smtp_user` | `TEXT` | YES | `—` | — | — |
| `smtp_port` | `INTEGER` | YES | `—` | — | — |
| `created_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |
| `updated_at` | `TIMESTAMPTZ` | YES | `NOW()` | — | — |

## `ai_verification_logs`

| Column | Type | Nullable | Default | Key | Check Constraint |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK | — |
| `work_order_id` | `UUID` | NO | `—` | UK, FK -> work_orders.id | — |
| `before_image_url` | `TEXT` | NO | `—` | — | — |
| `after_image_url` | `TEXT` | NO | `—` | — | — |
| `confidence_score` | `NUMERIC` | NO | `—` | — | — |
| `result` | `TEXT` | NO | `—` | — | `result IN ('Pass','Fail','Flagged')` |
| `model_version` | `TEXT` | NO | `—` | — | — |
| `processing_time_ms` | `INTEGER` | YES | `—` | — | — |
| `verified_at` | `TIMESTAMPTZ` | NO | `—` | — | — |
| `metrics` | `JSONB` | YES | `—` | — | — |
| `fraud_analysis` | `JSONB` | YES | `—` | — | — |
| `quality_assessment` | `JSONB` | YES | `—` | — | — |
| `findings` | `TEXT[]` | YES | `—` | — | — |
| `service_recommendation` | `TEXT` | YES | `—` | — | — |
