import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  Header,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import type { AuthResponse, ApiResponse, AuthUser } from "@app/types";
import { IsEmail, IsString, IsOptional } from "class-validator";
import { ApiTags, ApiOperation, ApiResponse as SwaggerApiResponse, ApiBearerAuth } from "@nestjs/swagger";

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;

  @IsString()
  @IsOptional()
  name?: string;
}

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Login user" })
  @SwaggerApiResponse({ status: 200, description: "User logged in" })
  @SwaggerApiResponse({ status: 401, description: "Invalid credentials" })
  async login(@Body() loginDto: LoginDto): Promise<ApiResponse<AuthResponse>> {
    const response = await this.authService.login(loginDto.email, loginDto.password);
    return { data: response };
  }

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Register new user" })
  @SwaggerApiResponse({ status: 201, description: "User registered" })
  @SwaggerApiResponse({ status: 409, description: "User already exists" })
  async register(@Body() registerDto: RegisterDto): Promise<ApiResponse<AuthResponse>> {
    const response = await this.authService.register(
      registerDto.email,
      registerDto.password,
      registerDto.name
    );
    return { data: response, message: "User registered successfully" };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout user" })
  @SwaggerApiResponse({ status: 200, description: "User logged out" })
  async logout(@Headers("authorization") authHeader: string): Promise<ApiResponse<void>> {
    const token = this.extractToken(authHeader);
    if (token) {
      await this.authService.logout(token);
    }
    return { message: "Logged out successfully" };
  }

  @Get("me")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current user" })
  @SwaggerApiResponse({ status: 200, description: "Returns current user" })
  @SwaggerApiResponse({ status: 401, description: "Unauthorized" })
  async me(@Headers("authorization") authHeader: string): Promise<ApiResponse<AuthUser>> {
    const token = this.extractToken(authHeader);
    if (!token) {
      throw new UnauthorizedException("No token provided");
    }

    const user = await this.authService.validateToken(token);
    if (!user) {
      throw new UnauthorizedException("Invalid token");
    }

    return { data: user };
  }

  private extractToken(authHeader: string | undefined): string | null {
    if (!authHeader) {
      return null;
    }
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return null;
    }
    return parts[1];
  }
}
