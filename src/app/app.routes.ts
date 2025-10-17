import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'home', loadComponent: () => import('./components/home-component/home-component').then(c => c.HomeComponent) },
  { path: 'login', loadComponent: () => import('./components/login-component/login-component').then(c => c.LoginComponent) },
  { path: 'quien-soy', loadComponent: () => import('./components/quien-soy-component/quien-soy-component').then(c => c.QuienSoyComponent) },
  { path: 'register', loadComponent: () => import('./components/register-component/register-component').then(c => c.RegisterComponent) },

  {
    path: 'home-aux',
    loadComponent: () => import('./components/home-aux-component/home-aux-component').then(c => c.HomeAuxComponent),
    children: [
      { path: 'chat', loadComponent: () => import('./components/chat-component/chat-component').then(c => c.ChatComponent) },
      { path: 'ahorcado', loadComponent: () => import('./components/ahorcado-component/ahorcado-component').then(c => c.AhorcadoComponent) },
      { path: 'mayor-menor', loadComponent: () => import('./components/mayor-menor-component/mayor-menor-component').then(c => c.MayorMenorComponent) },
      { path: 'preguntados', loadComponent: () => import('./components/preguntados-component/preguntados-component').then(c => c.PreguntadosComponent) },
      { path: 'juego-propio', loadComponent: () => import('./components/juego-propio-component/juego-propio-component').then(c => c.JuegoPropioComponent) },
    ]
  },

  // Standalone Encuesta route
  { path: 'encuesta', loadComponent: () => import('./components/encuesta-component/encuesta-component').then(c => c.EncuestaComponent) },

  { path: '', redirectTo: '/home', pathMatch: 'full' }
];

