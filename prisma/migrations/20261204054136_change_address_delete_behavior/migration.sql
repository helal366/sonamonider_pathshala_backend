-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_permanent_address_id_fkey";

-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_present_address_id_fkey";

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_permanent_address_id_fkey" FOREIGN KEY ("permanent_address_id") REFERENCES "permanent_addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_present_address_id_fkey" FOREIGN KEY ("present_address_id") REFERENCES "present_addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
