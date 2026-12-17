# Master Admin: Har Menu Ka Kaam (Simple Guide)

## 1. Dashboard (`/master/dashboard`)
- **Kaam**: Puri platform ka quick overview dikhana: companies, admins, trials, paid plans, revenue, renewals, support tickets aur system alerts.
- **Buttons / Cards**:
  - **Total Admins**: Company Administrators page kholta hai.
  - **Free Trial Admins**: Companies page par trial companies dikhata hai.
  - **Expired Trials**: Companies page par expired trial records dikhata hai.
  - **Active Paid Plans**: Subscriptions page kholta hai.
  - **Total Revenue**: Payments page kholta hai.
  - **Monthly Run-Rate**: Subscriptions page kholta hai.
  - **Upcoming Renewals**: Subscriptions page kholta hai.
  - **Open Support Tickets**: Support Tickets page kholta hai.
  - **View Logs**: Activity & Audit Logs page kholta hai.
  - **Add Company**: Nayi company aur first admin banane ka form kholta hai.
  - **Manage Admins**: Company Administrators page kholta hai.
  - **Support Tickets**: Support Tickets page kholta hai.
  - **Mark Contacted**: Demo request ka status `CONTACTED` karta hai.
  - **Schedule**: Demo request ka status `SCHEDULED` karta hai.
- **Note**: Dashboard data load hone par PostgreSQL se sync message dikh sakta hai. Demo request action source code me connected hai; live external notification flow yahan separately verified nahi hai.

## 2. Companies (`/master/companies`)
- **Kaam**: Platform par registered client companies ko dekhna aur manage karna.
- **Information**: Company name, admin name, email, mobile, plan, status aur dates dikhte hain.
- **Buttons**:
  - **Add Company**: Company, plan aur initial administrator ka form kholta hai.
  - **View Details**: Company ka full detail page/modal kholta hai.
  - **Edit Company & Admin**: Company name aur admin details edit karne ka form kholta hai.
  - **Suspend / Activate**: Company account ka status badalta hai.
  - **Remove Company**: Confirmation ke baad company remove karta hai.
  - **Search**: Company list ko naam ya related text se filter karta hai.
  - **Status Filter**: All, Active, Suspended, Trial/Pilot aur Expired records filter karta hai.

## 3. Company Details (`/master/companies/:id`)
- **Kaam**: Ek company ki complete information, subscription aur plants dekhna.
- **Buttons**:
  - **Back to Companies**: Companies list par wapas jaata hai.
  - **Suspend Account / Activate Account**: Company account status badalta hai.
  - **Deactivate**: Current detail action se company/admin ko deactivate karne ka flow chalata hai.
  - **Edit Details**: Company name aur admin information edit karta hai.
  - **Manage / Provision Plants**: Company ke plant setup page par jaata hai.
  - **Extend Subscription (+1 Year)**: Subscription ko ek saal extend karta hai.
- **Tabs / Information**: Company profile, administrator, subscription aur plant information alag sections me dikh sakti hai.

## 4. Company Administrators (`/master/company-admins`)
- **Kaam**: Sabhi company admins ko dekhna aur unka account manage karna.
- **Buttons**:
  - **Add Administrator**: Naya company administrator banane ka form kholta hai.
  - **Reset Password**: Selected admin ka password reset flow chalata hai.
  - **Edit Admin**: Admin ka naam, email ya related details edit karta hai.
  - **Suspend / Activate Admin**: Admin login status badalta hai.
  - **Remove Admin**: Admin ko company administrator list se remove karta hai.
  - **Company Filter**: Kisi ek company ke admins dikhata hai.
  - **Status Filter**: Active ya Suspended admins filter karta hai.

## 5. Plans & Pricing (`/master/plans-pricing`)
- **Kaam**: Platform ke subscription plans aur unke features manage karna.
- **Buttons**:
  - **Create New Plan**: Naya subscription plan banane ka form kholta hai.
  - **Activate / Deactivate**: Plan ko available ya unavailable karta hai.
  - **Edit Plan**: Plan ka naam, price, duration, user limit aur features edit karta hai.
  - **Delete Plan**: Selected plan remove karta hai.
- **Information**: Price, user limit, duration, access level aur plan features dikhte hain.

## 6. Subscriptions (`/master/subscriptions`)
- **Kaam**: Companies ke active, suspended aur expired subscriptions track karna.
- **Information**: Company, admin, plan, expiry date aur subscription status.
- **Buttons**:
  - **Renew / Renew Subscription**: Company subscription renew karta hai.
  - **View / View Details**: Company details page kholta hai.
  - **Suspend / Activate**: Subscription ya company status badalta hai.
  - **Search**: Company ya admin ke naam se list filter karta hai.
  - **Status Filter**: All, Active aur Suspended records filter karta hai.

## 7. Payments (`/master/payments`)
- **Kaam**: Platform payment aur invoice records dekhna.
- **Information**: Invoice ID, company/plan, amount, date aur payment status.
- **Buttons**:
  - **Export Report**: Payment report export action start karta hai. **NOT VERIFIED**: current source me export button ka handler clearly connected nahi dikh raha.
  - **View Invoice**: Payment invoice detail kholta hai.
  - **Download PDF**: Invoice PDF download action chalata hai.
  - **Status Filter**: Paid, Overdue aur Pending payments filter karta hai.

## 8. Platform Users (`/master/platform-users`)
- **Kaam**: Platform ke users ko company aur role ke saath dekhna.
- **Information**: User name, email, company, role aur status.
- **Buttons**:
  - **View Profile**: User profile/details dikhata hai.
  - **Suspend User**: User account suspend karta hai.
  - **Activate User**: Suspended user ko active karta hai.
  - **Delete User Permanently**: Confirmation ke baad user delete karta hai.
  - **Search / Status Filter**: User list ko search aur Active/Suspended status se filter karta hai.

## 9. Analytics (`/master/analytics`)
- **Kaam**: Platform usage aur business metrics ka overview dikhana.
- **Information**: Platform ke usage, company plans aur platform performance metrics dikhte hain.
- **Buttons**: Current page source me koi clear action button nahi mila. **NOT VERIFIED**: Charts/metrics read-only hain ya nahi, runtime testing se verify nahi kiya gaya.

## 10. Activity & Audit Logs (`/master/audit-logs`)
- **Kaam**: Platform par kis user ne kya action kiya, uska record dekhna.
- **Information**: Log ID, date/time, user, event, target aur IP address.
- **Buttons**:
  - **View**: Selected log ka full detail kholta hai.
  - **Delete Record**: Ek audit record delete karta hai.
  - **Clear All Logs**: Sabhi logs clear karne ka confirmation flow kholta hai.
  - **Export Logs**: Audit logs export karta hai.
  - **Close / Cancel**: Detail ya confirmation modal band karta hai.
- **Note**: Audit records ke delete/clear actions visible aur connected source flow me hain. Compliance ke liye audit immutability requirement separately confirm karni chahiye.

## 11. Support Tickets (`/master/support-tickets`)
- **Kaam**: Companies ke support questions aur problems handle karna.
- **Information**: Ticket ID, company, subject, priority aur status.
- **Buttons**:
  - **View & Reply**: Ticket detail kholta hai aur reply bhejne ka form dikhata hai.
  - **Send**: Ticket me Master Admin ka reply save karta hai.
  - **Mark as Resolved**: Ticket ko Resolved karta hai.
  - **Delete Ticket**: Ticket delete karta hai.
  - **Close**: Ticket modal band karta hai.
  - **Status Filter**: Open, In Progress aur Resolved tickets filter karta hai.

## 12. Platform Settings (`/master/settings`)
- **Kaam**: Master Admin ke liye platform-level security aur system settings set karna.
- **Information / Controls**: Two-factor authentication, 21 CFR Part 11 signature PIN, strong password aur IP address logging options.
- **Button**:
  - **Save Platform Settings**: Settings ko save karta hai.
- **NOT VERIFIED**: Har setting ka live security behavior source inspection se separately prove nahi hua hai.

## Master Admin ka simple platform flow
1. **Dashboard** par companies, admins, plans, revenue aur tickets ka status dekho.
2. **Companies** me client company banao ya existing company manage karo.
3. Company ke liye **Company Administrator** banao.
4. **Plans & Pricing** me plan ready rakho aur **Subscriptions** me company ka plan check karo.
5. **Payments** me invoice/payment status dekho.
6. **Platform Users** me user account status manage karo.
7. **Analytics** me platform performance dekho.
8. **Audit Logs** me actions verify karo.
9. **Support Tickets** se company problems solve karo.
10. **Platform Settings** me security rules save karo.

## Accuracy Note
- Yeh summary actual Master Admin routes aur page source par based hai.
- Master Admin ko System Administrator se alag platform role ke roop me protect kiya gaya hai.
- Jahan button ya behavior runtime me verify nahi hua, wahan **NOT VERIFIED** likha gaya hai.
