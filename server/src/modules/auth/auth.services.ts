import { eq } from "drizzle-orm";
import { db } from "../../db";
import { users } from "../../db/schema";
import { AppError } from "../../utils/AppError";
import { comparePassword, hashPassword } from "../../utils/passwords";

export type SystemRole = "admin" | "user";

//? Create a new user
export const createUser = async (
  username: string,
  email: string,
  password: string,
) => {
  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const passwordHash = await hashPassword(password);

  const [created] = await db
    .insert(users)
    .values({ username, email, passwordHash })
    .returning({
      id: users.id,
      username: users.username,
      email: users.email,
      systemRole: users.systemRole,
      createdAt: users.createdAt,
    });

  return created;
};

//? Authenticate user
export const authenticateUser = async (email: string, password: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (!user) {
    throw new AppError(401, "Invalid credentials");
  }

  const passwordIsValid = await comparePassword(password, user.passwordHash);
  if (!passwordIsValid) {
    throw new AppError(401, "Invalid credentials");
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    systemRole: user.systemRole,
  };
};
