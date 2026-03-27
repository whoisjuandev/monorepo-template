import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import type { User, UserCreateInput, UserUpdateInput, ApiResponse } from "@app/types";
import {
  IsEmail,
  IsString,
  IsOptional,
  IsNotEmpty,
} from "class-validator";
import { ApiTags, ApiOperation, ApiResponse as SwaggerApiResponse } from "@nestjs/swagger";

class CreateUserDto implements UserCreateInput {
  @IsEmail()
  email!: string;

  @IsString()
  @IsOptional()
  name?: string;
}

class UpdateUserDto implements UserUpdateInput {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;
}

@ApiTags("users")
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: "Get all users" })
  @SwaggerApiResponse({ status: 200, description: "Returns all users" })
  async findAll(): Promise<ApiResponse<User[]>> {
    const users = await this.usersService.findAll();
    return { data: users };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a user by ID" })
  @SwaggerApiResponse({ status: 200, description: "Returns the user" })
  @SwaggerApiResponse({ status: 404, description: "User not found" })
  async findOne(@Param("id", ParseUUIDPipe) id: string): Promise<ApiResponse<User>> {
    const user = await this.usersService.findOne(id);
    return { data: user };
  }

  @Post()
  @ApiOperation({ summary: "Create a new user" })
  @SwaggerApiResponse({ status: 201, description: "User created" })
  async create(@Body() createUserDto: CreateUserDto): Promise<ApiResponse<User>> {
    const user = await this.usersService.create(createUserDto);
    return { data: user, message: "User created successfully" };
  }

  @Put(":id")
  @ApiOperation({ summary: "Update a user" })
  @SwaggerApiResponse({ status: 200, description: "User updated" })
  @SwaggerApiResponse({ status: 404, description: "User not found" })
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<ApiResponse<User>> {
    const user = await this.usersService.update(id, updateUserDto);
    return { data: user, message: "User updated successfully" };
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a user" })
  @SwaggerApiResponse({ status: 204, description: "User deleted" })
  @SwaggerApiResponse({ status: 404, description: "User not found" })
  async remove(@Param("id", ParseUUIDPipe) id: string): Promise<void> {
    await this.usersService.remove(id);
  }
}
