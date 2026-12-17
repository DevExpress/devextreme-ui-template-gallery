import { Component } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';

@Component({
  selector: 'app-login-oauth',
  templateUrl: './login-oauth.component.html',
  styleUrls: ['./login-oauth.component.scss'],
  imports: [
    DxButtonModule
  ]
})
export class LoginOauthComponent {}
