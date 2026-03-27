import { Injectable, NotFoundException, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { User, UserCreateInput, UserUpdateInput } from "@app/types";

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<User[]> {
    this.logger.log("Finding all users");
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
    return users.map(this.mapToUser);
  }

  async findOne(id: string): Promise<User> {
    this.logger.log(`Finding user: ${id}`);
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.mapToUser(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    this.logger.log(`Finding user by email: ${email}`);
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    return this.mapToUser(user);
  }

  async create(data: UserCreateInput): Promise<User> {
    this.logger.log(`Creating user: ${data.email}`);
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name || null,
      },
    });
    return this.mapToUser(user);
  }

  async update(id: string, data: UserUpdateInput): Promise<User> {
    this.logger.log(`Updating user: ${id}`);
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        email: data.email,
        name: data.name,
      },
    });
    return this.mapToUser(user);
  }

  async remove(id: string): Promise<void> {
    this.logger.log(`Deleting user: ${id}`);
    await this.prisma.user.delete({
      where: { id },
    });
  }

  private mapToUser(user: {
    id: string;
    email: string;
    name: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
