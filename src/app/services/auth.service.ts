import { Injectable } from '@angular/core';

@Injectable({
providedIn: 'root'
})
export class AuthService {
constructor() { }

getToken(): string | null {
// Placeholder: Reemplaza esto con tu lógica real de login
return 'TU_TOKEN_JWT_AQUI';
}
}