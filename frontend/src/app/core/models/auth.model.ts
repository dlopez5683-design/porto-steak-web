export interface LoginCredentials {
    email: string;
    password: string;
}


export interface AuthUser {
    id?: string;
    _id?: string;
    name: string;
    email: string;

    role:
        'OWNER' |
        'ADMIN' |
        'EMPLOYEE';
}


export interface LoginResponse {
    success: boolean;
    message?: string;
    token: string;
    user: AuthUser;
}