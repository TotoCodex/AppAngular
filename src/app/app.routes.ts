import { Routes } from '@angular/router';
import { QuienSoyComponent } from './components/quien-soy-component/quien-soy-component';
import { HomeComponent } from './components/home-component/home-component';
import { RegisterComponent } from './components/register-component/register-component';
import { LoginComponent } from './components/login-component/login-component';
import { HomeAuxComponent } from './components/home-aux-component/home-aux-component';
import { ChatComponent } from './components/chat-component/chat-component';
import { AhorcadoComponent } from './components/ahorcado-component/ahorcado-component';



export const routes: Routes = [
  { path: 'home', component: HomeComponent },
  { path: 'quien-soy', component: QuienSoyComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home-aux', component: HomeAuxComponent },
  { path: 'login', component: LoginComponent },
  { path: 'chat', component: ChatComponent},
  { path: 'ahorcado', component: AhorcadoComponent},
  { path: '', redirectTo: '/home', pathMatch: 'full' }
];