import {Router} from 'express';import {auth} from '../middleware/auth.js';import * as c from '../controllers/financeController.js';const r=Router();r.use(auth);
r.get('/dashboard',c.dashboard);r.get('/analytics',c.analytics);r.get('/availability',c.availability);
r.get('/accounts',c.accounts);r.post('/accounts',c.addAccount);r.put('/accounts/:id',c.updateAccount);r.delete('/accounts/:id',c.deleteAccount);
r.get('/transactions',c.transactions);r.post('/transactions',c.addTransaction);r.put('/transactions/:id',c.updateTransaction);r.delete('/transactions/:id',c.deleteTransaction);
r.get('/budgets',c.budgets);r.post('/budgets',c.saveBudget);r.delete('/budgets/:id',c.deleteBudget);
r.get('/goals',c.goals);r.post('/goals',c.addGoal);r.put('/goals/:id',c.updateGoal);r.delete('/goals/:id',c.deleteGoal);
r.get('/recurring',c.recurring);r.post('/recurring',c.addRecurring);r.patch('/recurring/:id',c.toggleRecurring);r.delete('/recurring/:id',c.deleteRecurring);export default r;
