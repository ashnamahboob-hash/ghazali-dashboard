import { WorkerEntrypoint } from 'cloudflare:workers';
import { sendOfficialMail } from './accounts.mjs';
export class OwnerMailService extends WorkerEntrypoint {
 async sendMail(id) { return await sendOfficialMail(this.env,id); }
}
