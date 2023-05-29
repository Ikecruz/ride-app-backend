-- CreateTable
CREATE TABLE "referral_reward" (
    "id" SERIAL NOT NULL,
    "type" "CancelledBy" NOT NULL,
    "amount" INTEGER NOT NULL,
    "referrer_trips" INTEGER NOT NULL,
    "referred_user_trips" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "referral_reward_pkey" PRIMARY KEY ("id")
);
