import { db as PrismaDB } from "@job-classifier/db";

PrismaDB.connect({
    url: process.env.DATABASE_URL!
})

const db = PrismaDB.orm.public;

export { db };