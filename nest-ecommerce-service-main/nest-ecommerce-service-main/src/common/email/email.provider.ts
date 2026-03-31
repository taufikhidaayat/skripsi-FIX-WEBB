import { Resend } from 'resend';

export const EmailProvider = {
  provide: 'RESEND_CLIENT',
  useFactory: () => {
    return new Resend(process.env.RESEND_API_KEY);
  },
};
