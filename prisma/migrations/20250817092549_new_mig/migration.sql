-- DropForeignKey
ALTER TABLE "visitor_session" DROP CONSTRAINT "visitor_session_user_id_fkey";

-- AlterTable
ALTER TABLE "visitor_session" ALTER COLUMN "id" DROP DEFAULT;

-- AddForeignKey
ALTER TABLE "visitor_session" ADD CONSTRAINT "visitor_session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "app_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
