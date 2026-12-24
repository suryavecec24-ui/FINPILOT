import { pool } from '../config/db.js';
// Financial-resource conflict engine: reserve recurring commitments and planned expenses before calculating spendable funds.
export async function availabilityFor(userId){
 const [[a]]=await pool.query('SELECT COALESCE(SUM(balance),0) total FROM accounts WHERE user_id=? AND is_active=1',[userId]);
 const [recurring]=await pool.query("SELECT amount,frequency,next_due_date FROM recurring_payments WHERE user_id=? AND is_active=1 AND next_due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(),INTERVAL 30 DAY)",[userId]);
 const [[p]]=await pool.query("SELECT COALESCE(SUM(amount),0) total FROM transactions WHERE user_id=? AND status='planned' AND type='expense' AND transaction_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(),INTERVAL 30 DAY)",[userId]);
 const [[b]]=await pool.query("SELECT COALESCE(SUM(GREATEST((SELECT COALESCE(SUM(t.amount),0) FROM transactions t WHERE t.user_id=budgets.user_id AND t.category=budgets.category AND t.type='expense' AND t.status='completed' AND DATE_FORMAT(t.transaction_date,'%Y-%m')=budgets.month_key)-budgets.amount_limit,0)),0) total FROM budgets WHERE user_id=? AND month_key=DATE_FORMAT(CURDATE(),'%Y-%m')",[userId]);
 // Count each weekly occurrence within the next 30 days; monthly/yearly commitments occur once in that window.
 const today=new Date();today.setHours(0,0,0,0);const end=new Date(today);end.setDate(end.getDate()+30);
 let reservedRecurring=0;
 for(const item of recurring){const due=new Date(`${item.next_due_date}T00:00:00`);if(item.frequency==='weekly'){for(let d=new Date(due);d<=end;d.setDate(d.getDate()+7))reservedRecurring+=Number(item.amount);}else reservedRecurring+=Number(item.amount);}
 const balance=Number(a.total),reservedPlanned=Number(p.total),budgetOverrun=Number(b.total);
 return {totalBalance:balance,reservedRecurring,reservedPlanned,budgetOverrun,availableToSpend:Math.max(0,balance-reservedRecurring-reservedPlanned-budgetOverrun),hasConflict:balance<reservedRecurring+reservedPlanned+budgetOverrun};
}
export async function conflictsFor(userId){
 const av=await availabilityFor(userId);const conflicts=[];
 if(av.reservedRecurring+av.reservedPlanned>av.totalBalance)conflicts.push({code:'CASHFLOW_SHORTFALL',severity:'high',title:'Upcoming commitments exceed your balance',detail:`Upcoming recurring and planned expenses reserve ₹${(av.reservedRecurring+av.reservedPlanned).toFixed(2)} against ₹${av.totalBalance.toFixed(2)} available.`});
 if(av.budgetOverrun>0)conflicts.push({code:'BUDGET_OVERRUN',severity:'medium',title:'One or more budgets are over limit',detail:`Current monthly budget overrun is ₹${av.budgetOverrun.toFixed(2)}.`});
 const [dupes]=await pool.query("SELECT category,COUNT(*) n FROM transactions WHERE user_id=? AND type='expense' AND transaction_date>=DATE_SUB(CURDATE(),INTERVAL 7 DAY) GROUP BY category HAVING COUNT(*)>=5",[userId]);
 for(const d of dupes)conflicts.push({code:'SPENDING_SPIKE',severity:'medium',title:`Frequent spending: ${d.category}`,detail:`You recorded ${d.n} expenses in this category in the last seven days.`});
 return {availability:av,conflicts};
}
