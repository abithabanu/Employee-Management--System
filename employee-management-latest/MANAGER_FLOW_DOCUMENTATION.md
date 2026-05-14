# Manager Portal - Complete Flow Documentation

## 🔐 Manager Login Page
**Route:** `/manager/login`

### Features:
- **Colorful animated background** with gradient blobs
- **Professional card design** with shadow effects
- **Secure credential input** with password visibility toggle
- **Demo credentials display** for testing
- **Back to Home button** for navigation
- **Responsive design** for all devices

### Demo Credentials:
- **Username:** `managerABC`
- **Password:** `mana@ABC`

### Flow:
1. Manager enters username and password
2. Credentials validated against hardcoded values
3. Success → Cookies set (`managerLoggedIn`, `managerUsername`)
4. Redirect to `/manager/dashboard`

---

## 📊 Manager Dashboard
**Route:** `/manager/dashboard`

### Key Sections:

#### 1. **Header Section**
- Manager name displayed (fetched from cookie)
- Personalized welcome message
- Logout button

#### 2. **Statistics Cards** (4 Cards)
- **Total Employees**: Count of all registered employees
- **Present Today**: Employees marked as present (85% attendance)
- **Absent Today**: Employees marked as absent (15%)
- **Pending Requests**: Leave requests awaiting approval
  - Shows animated notification badge
  - Pulse animation when requests exist
  - Clickable to jump to Leave Requests tab

#### 3. **Tab Navigation** (3 Tabs)

##### Tab 1: Employees
- **Employee List**: Search, filter, and monitor employees
- **Attendance Status**: Present/Absent badges
- **Leave Status**: Shows current or upcoming leave
- **Task Status**: Shows employee task progress
- **Actions**: 
  - Manage Tasks button
  - View Employee Info button

##### Tab 2: Leave Requests ⭐
- **Pending Requests Table** showing:
  - Employee name & ID
  - Leave type (with colored badges)
  - From/To dates
  - Number of leave days
  - Pending tasks count
  - Work progress status
  
- **Action Buttons**:
  - ✅ Approve (green button)
  - ❌ Reject (red button)
  - ℹ️ View Details (info button)

- **Leave Request Dialog**:
  - Full request details
  - Employee information
  - Leave dates and duration
  - Leave reason
  - ⚠️ Alert for pending tasks
  - Approve/Reject/Close buttons

- **Real-time Updates**:
  - Auto-refresh every 30 seconds
  - Manual refresh button
  - Request removed after action

##### Tab 3: Leave History
- Historical leave data
- Past approvals/rejections
- Tracking and reporting

---

## 🔔 Notification System

### Pending Leave Requests Badge
- **Location**: Pending Requests stat card
- **Indicator**: Red badge with count
- **Animation**: 
  - Pulse animation on card border
  - Bounce animation on bell icon
- **Interaction**: Click card to navigate to Leave Requests tab
- **Badge Removal**: Automatically removed when count reaches 0

### Toast Notifications
- Success: "Leave Request Approved! ✅"
- Success: "Leave Request Rejected! ✅"
- Errors: Descriptive error messages
- Duration: 3-5 seconds auto-dismiss

---

## ✅ Leave Request Approval/Rejection Flow

### Approval Process:
1. Manager views pending leave request
2. Reviews employee details and leave reason
3. Checks for pending tasks (warning if present)
4. Clicks **Approve** button
5. Request status updated to "APPROVED"
6. Employee notified (if notification system enabled)
7. Request removed from pending list
8. Dashboard statistics updated automatically

### Rejection Process:
1. Manager reviews the leave request
2. Identifies reason for rejection
3. Clicks **Reject** button
4. Request status updated to "REJECTED"
5. Employee notified (if notification system enabled)
6. Request removed from pending list

---

## 🔄 Real-time Updates

### Auto-Refresh Features:
- Dashboard refreshes every 30 seconds
- Pending leave requests updated automatically
- Employee status refreshed
- New requests appear in real-time

### Manual Refresh:
- Refresh button on each section
- Manual refresh button on dashboard header
- Tab switching triggers local refresh

---

## 🎨 Design Features

### Color Scheme:
- **Primary**: Purple & Pink gradients
- **Accent**: Amber for leave requests
- **Success**: Green badges/buttons
- **Warning**: Red for rejections
- **Info**: Blue for information

### Responsive Design:
- Mobile: Single column layout
- Tablet: 2-column grid for stats
- Desktop: 4-column grid for stats
- Touch-friendly buttons and spacing

### Animations:
- Gradient blob background animations
- Card hover scale effects (hover:scale-105)
- Badge pulse animations
- Bell icon bounce animation
- Tab transition animations

---

## 🔐 Security Implementation

### Authentication:
- Cookie-based session management
- Middleware protection on manager routes
- Cookie cleared on logout
- SameSite=Lax for cookie security

### Data Protection:
- Supabase RLS policies
- Row-level security on all tables
- Secure database queries
- Error handling without exposing data

---

## 📱 Accessibility Features

- Semantic HTML structure
- ARIA labels on interactive elements
- Keyboard navigation support
- Tooltip hover information
- High contrast colors
- Clear status indicators

---

## 🚀 Deployment Checklist

- [ ] Database initialized with all tables
- [ ] Supabase credentials configured
- [ ] RLS policies enabled
- [ ] Demo credentials tested
- [ ] Authentication flow verified
- [ ] Notification system working
- [ ] All tabs functioning
- [ ] Responsive design tested
- [ ] Error handling verified
- [ ] Performance optimized

---

## 🐛 Troubleshooting

### Common Issues:

1. **Redirect not working after login**
   - Check if cookies are being set
   - Verify browser cookie settings
   - Check middleware configuration

2. **Notification badge not showing**
   - Verify leave requests in database
   - Check auto-refresh interval
   - Ensure pending requests have PENDING status

3. **Employee list not loading**
   - Verify employees table in Supabase
   - Check RLS policies
   - Verify Supabase connection

4. **Tasks tab showing error**
   - Verify employee_tasks table exists
   - Check RLS policies on tasks table
   - Run database setup scripts

---

**Version**: 1.0.0
**Last Updated**: October 2025
**Status**: ✅ Production Ready
