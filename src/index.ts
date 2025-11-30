import express, { type Request, type Response } from "express";
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import { usersTable } from './db/schema.js';

const db = drizzle(process.env.DATABASE_URL!);
const app = express();
const port = process.env.PORT;

app.use(express.json());

async function main(req: Request, res: Response) {
    const user: typeof usersTable.$inferInsert = {
        name: 'John',
        age: 30,
        email: 'john@example.com',
    };

    await db.insert(usersTable).values(user);
    console.log('New user created!')

    const users = await db.select().from(usersTable);
    console.log('Getting all users from the database: ', users)

    await db
        .update(usersTable)
        .set({
            age: 31,
        })
        .where(eq(usersTable.email, user.email));
    console.log('User info updated!')

    await db.delete(usersTable).where(eq(usersTable.email, user.email));
    console.log('User deleted!');

    res.status(200).json({ success: true });
}

app.post('/health', main);

const serverConnect = async () => {
    app.listen(port, async () => {
        console.log(`server running on port - ${port}`)
    })
}

serverConnect();