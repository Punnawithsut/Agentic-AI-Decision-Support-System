import Elysia from "elysia";
import type { SignUpEmailRequest } from "../domain";
import { signUpEmail } from "../services";

export const app = new Elysia({
    prefix: '/auth'
})
    .post('/signUp', async (data: SignUpEmailRequest) => {
        return signUpEmail()
    })
