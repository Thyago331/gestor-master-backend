import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { Transporter } from "nodemailer";

@Injectable()
export class EmailService {
  private readonly transporter: Transporter;
  private readonly appBaseUrl: string;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    const port = Number(this.config.get<string>("SMTP_PORT") ?? 1025);
    const user = this.config.get<string>("SMTP_USER");
    const pass = this.config.get<string>("SMTP_PASS");

    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>("SMTP_HOST") ?? "localhost",
      port,
      secure: port === 465,
      auth: user ? { user, pass } : undefined
    });
    this.appBaseUrl = this.config.get<string>("APP_BASE_URL") ?? "http://localhost:5173";
    this.from = this.config.get<string>("SMTP_FROM") ?? "no-reply@gestor-master.local";
  }

  async sendActivationEmail(email: string, token: string) {
    const url = `${this.appBaseUrl}/ativacao?token=${encodeURIComponent(token)}`;
    await this.transporter.sendMail({
      to: email,
      from: this.from,
      subject: "Ativacao de Conta - Gestor Master",
      text: `Acesse ${url} para ativar sua conta.`
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const url = `${this.appBaseUrl}/recuperar-senha?token=${encodeURIComponent(token)}`;
    await this.transporter.sendMail({
      to: email,
      from: this.from,
      subject: "Recuperacao de senha - Gestor Master",
      text: `Acesse ${url} para definir uma nova senha.`
    });
  }
}
