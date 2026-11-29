import { eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { user } from "../schema";

export class AuthRepository {
    async findByEmail(email: string) {
        const [existingUser] = await db
            .select()
            .from(user)
            .where(eq(sql`lower(${user.email})`, email.toLowerCase()))
            .limit(1);

        return existingUser;
    }
}
