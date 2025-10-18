# 🗺️ Architecture & Flow Diagrams

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   React Application                   │  │
│  │                                                        │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────┐          │  │
│  │  │  Pages   │  │Components│  │  Hooks    │          │  │
│  │  │ (Routes) │→ │   (UI)   │→ │(Business) │          │  │
│  │  └──────────┘  └──────────┘  └───────────┘          │  │
│  │                       ↓                                │  │
│  │              ┌─────────────────┐                      │  │
│  │              │  AuthContext    │                      │  │
│  │              │  (Global State) │                      │  │
│  │              └─────────────────┘                      │  │
│  └────────────────────┬───────────────────────────────────┘ │
└────────────────────────┼─────────────────────────────────────┘
                         │
                         ↓
              ┌──────────────────────┐
              │  Firebase SDK        │
              │  (Client Library)    │
              └──────────┬───────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ↓                ↓                ↓
┌──────────────┐  ┌─────────────┐  ┌──────────────┐
│   Firebase   │  │  Firestore  │  │   Storage    │
│     Auth     │  │  Database   │  │ (File Store) │
│              │  │             │  │              │
│ • Email/Pass │  │ • Users     │  │ • Avatars    │
│ • Google     │  │ • Posts     │  │ • Post imgs  │
│ • Sessions   │  │ • Comments  │  │              │
└──────────────┘  └─────────────┘  └──────────────┘
```

---

## 🔄 User Flow - Authentication

```
                     ┌─────────────┐
                     │  Landing    │
                     │   Page      │
                     └──────┬──────┘
                            │
                ┌───────────┴───────────┐
                │                       │
          ┌─────▼─────┐         ┌──────▼──────┐
          │   Login   │         │   Signup    │
          └─────┬─────┘         └──────┬──────┘
                │                      │
    ┌───────────┴───────────┐         │
    │                       │         │
┌───▼────┐          ┌───────▼─────────▼──────┐
│ Email/ │          │   Google OAuth          │
│Password│          └───────┬─────────────────┘
└───┬────┘                  │
    │                       │
    └───────────┬───────────┘
                │
        ┌───────▼────────┐
        │  Firebase Auth │
        │   Validates    │
        └───────┬────────┘
                │
         ┌──────▼──────┐
         │  Create/Get │
         │  User Doc   │
         │  Firestore  │
         └──────┬──────┘
                │
         ┌──────▼──────┐
         │  Set Auth   │
         │   Context   │
         └──────┬──────┘
                │
         ┌──────▼──────┐
         │  Redirect   │
         │  to Home    │
         └─────────────┘
```

---

## 📝 Post Creation Flow

```
User on Community Page
         │
         ↓
Click "Create Post" (+)
         │
         ↓
┌────────────────────┐
│  CreatePostModal   │
│  Opens             │
└────────┬───────────┘
         │
    ┌────▼────┐
    │  Enter  │
    │  Title  │
    └────┬────┘
         │
    ┌────▼────┐
    │  Enter  │
    │  Body   │
    │(optional)│
    └────┬────┘
         │
    ┌────▼────┐
    │  Upload │
    │  Image  │
    │(optional)│
    └────┬────┘
         │
    ┌────▼────┐
    │  Click  │
    │  Post   │
    └────┬────┘
         │
         ↓
┌─────────────────────┐
│ If image selected:  │
│ uploadImage()       │
│ → Firebase Storage  │
│ → Get download URL  │
└────────┬────────────┘
         │
         ↓
┌─────────────────────┐
│ createPost()        │
│ → Add to Firestore  │
│ → posts collection  │
└────────┬────────────┘
         │
         ↓
┌─────────────────────┐
│ Update Community    │
│ → Increment         │
│   postCount         │
└────────┬────────────┘
         │
         ↓
┌─────────────────────┐
│ Real-time Listener  │
│ → Detects new post  │
│ → Updates UI        │
└────────┬────────────┘
         │
         ↓
    Post Appears
    Instantly!
```

---

## 💬 Comment Flow

```
User Views Post
      │
      ↓
Scrolls to Comments
      │
      ↓
Enters Comment Text
      │
      ↓
Clicks "Comment"
      │
      ↓
┌─────────────────────┐
│  addComment()       │
│  → Firestore        │
│  posts/{id}/        │
│    comments/        │
└────────┬────────────┘
         │
         ↓
┌─────────────────────┐
│  Update Post        │
│  → Increment        │
│    commentCount     │
└────────┬────────────┘
         │
         ↓
┌─────────────────────┐
│  onSnapshot         │
│  Listener           │
│  → Detects change   │
└────────┬────────────┘
         │
         ↓
Comment Appears Live
(for all users viewing)
```

---

## 🏘️ Community Join Flow

```
User Browses Discover Page
         │
         ↓
Sees Interesting Community
         │
         ↓
Clicks "Join" Button
         │
         ↓
┌────────────────────────┐
│  joinCommunity()       │
│                        │
│  Two Updates:          │
│  1. Add user to        │
│     community.members[]│
│  2. Add community to   │
│     user.joinedComs[]  │
└───────┬────────────────┘
        │
        ↓
┌───────────────────────┐
│  Increment            │
│  community.memberCount│
└───────┬───────────────┘
        │
        ↓
┌───────────────────────┐
│  refreshUserData()    │
│  → Update Context     │
└───────┬───────────────┘
        │
        ↓
Button Changes to "Leave"
        │
        ↓
Posts from this community
now appear in Home feed
```

---

## 🔥 Real-Time Data Flow

```
                    User Action
                    (e.g., upvote)
                         │
                         ↓
                 ┌───────────────┐
                 │  updateDoc()  │
                 │  Firestore    │
                 └───────┬───────┘
                         │
            ┌────────────┴────────────┐
            │                         │
      Sends update              Broadcasts
      to Firestore              to all clients
            │                         │
            ↓                         ↓
   ┌────────────────┐        ┌──────────────┐
   │  Server-side   │        │  onSnapshot  │
   │  Processing    │        │  Listeners   │
   └────────┬───────┘        └──────┬───────┘
            │                       │
            └───────────┬───────────┘
                        │
                Real-time Update
                        │
           ┌────────────┼────────────┐
           │            │            │
      Browser A    Browser B    Browser C
      (Original)   (Viewing)    (Viewing)
           │            │            │
           ↓            ↓            ↓
    UI Updates    UI Updates    UI Updates
    Instantly!    Instantly!    Instantly!
```

---

## 🗂️ Data Structure Relationships

```
users (collection)
  └── {userId} (document)
       ├── username
       ├── email
       ├── joinedCommunities[] ─────┐
       └── ...                       │
                                     │
                                     │
communities (collection)             │
  └── {communityId} (document) ◄─────┘
       ├── name
       ├── members[] ───────┐
       ├── creatorId        │
       └── ...              │
                            │
                            │
posts (collection)          │
  └── {postId} (document) ◄─┘
       ├── title
       ├── communityId ────┐
       ├── authorId ───┐   │
       ├── upvotes     │   │
       │               │   │
       ├── upvotes/ (subcollection)
       │    └── {userId}
       │         └── timestamp
       │               │   │
       └── comments/ (subcollection)
            └── {commentId}
                 ├── userId ◄─┘
                 ├── content
                 └── ...
                 
Storage (buckets)
  ├── avatars/
  │    └── {userId}/
  │         └── image.jpg
  └── posts/
       └── {communityId}/
            └── image.jpg
```

---

## 🔐 Security Rules Flow

```
Client Request (e.g., createPost)
         │
         ↓
┌────────────────────┐
│  Firebase SDK      │
│  Sends Request     │
└────────┬───────────┘
         │
         ↓
┌────────────────────┐
│  Firebase Server   │
│  Receives Request  │
└────────┬───────────┘
         │
         ↓
┌────────────────────┐
│  Security Rules    │
│  Check:            │
│  • Is user auth?   │
│  • Is user owner?  │
│  • Valid data?     │
└────────┬───────────┘
         │
    ┌────┴────┐
    │         │
    ↓         ↓
  ALLOW     DENY
    │         │
    ↓         ↓
Perform     Return
Operation   Error
    │         │
    ↓         ↓
Return      Client
Success     Gets Error
```

---

## 🎨 Component Hierarchy

```
App.jsx (Router)
  │
  ├─ Navbar (always visible when logged in)
  │
  └─ Routes
       │
       ├─ Home
       │   └─ PostCard (multiple)
       │       └─ upvote, comment buttons
       │
       ├─ Discover
       │   └─ CommunityCard (multiple)
       │       └─ join/leave button
       │
       ├─ MyCommunities
       │   └─ CommunityCard (multiple)
       │
       ├─ Community
       │   ├─ Community Header
       │   ├─ CreatePostModal (conditional)
       │   └─ PostCard (multiple)
       │
       ├─ PostDetail
       │   ├─ Post Content
       │   └─ CommentSection
       │       ├─ Comment Form
       │       └─ Comment List
       │           └─ Individual Comments
       │
       ├─ Profile
       │   ├─ Profile Header
       │   ├─ Edit Form (conditional)
       │   └─ User's Posts
       │       └─ PostCard (multiple)
       │
       ├─ Login
       │   └─ Login Form
       │       ├─ Email/Password
       │       └─ Google Button
       │
       └─ Signup
           └─ Signup Form
               ├─ User Details
               └─ Google Button
```

---

## 🎯 Hook Usage Pattern

```
Page Component
      │
      ↓
Uses Custom Hook
(e.g., useCommunityPosts)
      │
      ↓
Hook Sets Up:
┌─────────────────────────┐
│  1. State variables     │
│     - data              │
│     - loading           │
│     - error             │
└────────┬────────────────┘
         │
         ↓
┌─────────────────────────┐
│  2. useEffect           │
│     - Creates query     │
│     - Sets up listener  │
│     - onSnapshot()      │
└────────┬────────────────┘
         │
         ↓
┌─────────────────────────┐
│  3. Cleanup function    │
│     - Unsubscribe       │
│     - On unmount        │
└────────┬────────────────┘
         │
         ↓
Returns: { data, loading, error }
         │
         ↓
Component uses data to render UI
         │
         ↓
Data changes in Firestore
         │
         ↓
onSnapshot callback fires
         │
         ↓
State updates automatically
         │
         ↓
Component re-renders with new data
```

---

## 🚀 Deployment Flow

```
Development
     │
     ↓
npm run build
     │
     ↓
Creates dist/
     │
     ├─ index.html
     ├─ assets/
     │   ├─ index-abc123.js (minified)
     │   └─ index-xyz789.css (minified)
     └─ vite.svg
     │
     ↓
firebase deploy
     │
     ↓
Firebase CLI:
├─ Uploads files
├─ Deploys rules
├─ Sets up hosting
└─ Configures CDN
     │
     ↓
Live at:
your-project.web.app
     │
     ↓
Users access via CDN
(Fast global delivery)
```

---

## 📊 Performance Optimization Flow

```
User Navigates to Page
         │
         ↓
┌────────────────────┐
│  Route Lazy Load   │
│  (Code Splitting)  │
└────────┬───────────┘
         │
         ↓
┌────────────────────┐
│  Show Loader       │
└────────┬───────────┘
         │
         ↓
┌────────────────────┐
│  Firestore Query   │
│  with limit(20)    │
└────────┬───────────┘
         │
         ↓
┌────────────────────┐
│  Offline Cache     │
│  Check first       │
└────────┬───────────┘
         │
    ┌────┴────┐
    │         │
  Cache    No Cache
  Hit      (Fetch)
    │         │
    └────┬────┘
         │
         ↓
┌────────────────────┐
│  Render Data       │
└────────┬───────────┘
         │
         ↓
┌────────────────────┐
│  Lazy Load Images  │
│  (As scroll)       │
└────────────────────┘
```

---

## 🔄 State Management Flow

```
                AuthContext Provider
                     (Global)
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   currentUser      userData        functions
   (from Auth)    (from Firestore)  (login, logout)
        │                │                │
        └────────────────┼────────────────┘
                         │
                    Consumed by:
                         │
        ┌────────────────┼────────────────┐
        │                │                │
      Pages          Components         Hooks
        │                │                │
    ┌───▼───┐        ┌───▼───┐       ┌───▼───┐
    │ Home  │        │Navbar │       │useAuth│
    │Profile│        │ Card  │       │       │
    └───────┘        └───────┘       └───────┘
```

---

**These diagrams show how all pieces work together to create a seamless, real-time social platform! 🎯**
