import { Injectable, UnauthorizedException, ConflictException, Logger } from "@nestjs/common";
import { UsersService } from "../users/users.service";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser, AuthResponse } from "@app/types";
import * as crypto from "crypto";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService
  ) {}

  async register(email: string, password: string, name?: string): Promise<AuthResponse> {
    this.logger.log(`Registering user: ${email}`);

    // Check if user exists
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException("User already exists");
    }

    // Create user (in a real app, you'd hash the password)
    const user = await this.usersService.create({ email, name });

    // Create session
    const sessionToken = this.generateToken();
    await this.createSession(user.id, sessionToken);

    return {
      user: this.mapToAuthUser(user),
      sessionToken,
    };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    this.logger.log(`Logging in user: ${email}`);

    // Find user (in a real app, you'd verify the password)
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Create session
    const sessionToken = this.generateToken();
    await this.createSession(user.id, sessionToken);

    return {
      user: this.mapToAuthUser(user),
      sessionToken,
    };
  }

  async logout(token: string): Promise<void> {
    this.logger.log("Logging out user");
    await this.prisma.session.deleteMany({
      where: { token },
    });
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.usersService.findOne(userId);
    return this.mapToAuthUser(user);
  }

  async validateToken(token: string): Promise<AuthUser | null> {
    const session = await this.prisma.session.findUnique({
      where: { token },
    });

    if (!session || (session.expiresAt && session.expiresAt < new Date())) {
      return null;
    }

    const user = await this.usersService.findOne(session.userId);
    return this.mapToAuthUser(user);
  }

  private async createSession(userId: string, token: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.prisma.session.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  }

  private generateToken(): string {
    return crypto.randomBytes(32).toString("hex");
  }

  private mapToAuthUser(user: { id: string; email: string; name: string | null }): AuthUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }
}
