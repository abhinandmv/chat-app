import type { RequestHandler, NextFunction, Request, Response } from 'express';

const TryCatch = (handler: RequestHandler): RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await handler(req,res,next);
        } catch (err) {
            res.status(500).json({ error: 'An unexpected error occurred' });
        }
    };
};

export default TryCatch;
