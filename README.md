# 🌐 MicroCommunities Platform

A modern, real-time social platform for creating and joining niche interest-based communities. Built with React.js and Firebase.

![Made with React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react)
![Firebase](https://img.shields.io/badge/Firebase-Latest-FFCA28?logo=firebase)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC?logo=tailwind-css)

## ✨ Features

- 🔐 **Authentication**: Email/Password and Google OAuth
- 👥 **Communities**: Create, join, and manage micro-communities
- 📝 **Posts**: Create posts with text and images
- 💬 **Comments**: Real-time commenting system
- ⬆️ **Upvoting**: Upvote posts and comments
- 🔄 **Real-time Updates**: Instant updates using Firestore snapshots
- 👤 **User Profiles**: Customizable profiles with avatars and bios
- 📱 **Responsive Design**: Mobile-friendly interface
- 🎨 **Modern UI**: Clean design with Tailwind CSS and Framer Motion animations

## 🚀 Tech Stack

- **Frontend**: React 19 with Hooks
- **Routing**: React Router DOM
- **State Management**: Zustand + Context API
- **Styling**: TailwindCSS
- **Animations**: Framer Motion
- **Backend**: Firebase
  - Authentication
  - Cloud Firestore
  - Cloud Storage
  - Cloud Functions (optional)
- **Build Tool**: Vite

## 📋 Prerequisites

- Node.js 16+ and npm
- Firebase account ([console.firebase.google.com](https://console.firebase.google.com))
- Git

## 🛠️ Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd InstaCommunities
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Setup

#### Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Once created, click on "Web" (</> icon) to add a web app
4. Register your app and copy the configuration

#### Enable Firebase Services

1. **Authentication**:
   - Go to Authentication > Sign-in method
   - Enable "Email/Password" and "Google" providers

2. **Firestore Database**:
   - Go to Firestore Database
   - Click "Create database"
   - Start in **test mode** (we'll add rules later)
   - Choose a location

3. **Storage**:
   - Go to Storage
   - Click "Get started"
   - Start in **test mode**

### 4. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Deploy Security Rules

#### Firestore Rules

1. Go to Firestore Database > Rules
2. Copy the contents of `firestore.rules` and paste it
3. Click "Publish"

#### Storage Rules

1. Go to Storage > Rules
2. Copy the contents of `storage.rules` and paste it
3. Click "Publish"

### 6. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📁 Project Structure

```
InstaCommunities/
├── public/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── CommunityCard.jsx
│   │   ├── PostCard.jsx
│   │   ├── CommentSection.jsx
│   │   ├── CreatePostModal.jsx
│   │   └── Loader.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── firebase/
│   │   ├── config.js
│   │   ├── auth.js
│   │   └── db.js
│   ├── hooks/
│   │   └── useFirestore.js
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Discover.jsx
│   │   ├── Community.jsx
│   │   ├── PostDetail.jsx
│   │   ├── Profile.jsx
│   │   ├── Login.jsx
│   │   └── Signup.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── firestore.rules
├── storage.rules
├── .env.example
└── package.json
```

## 🔥 Firestore Data Structure

```
users/
  {uid}/
    username: string
    displayName: string
    email: string
    bio: string
    photoURL: string
    joinedCommunities: array
    createdAt: timestamp

communities/
  {communityId}/
    name: string
    description: string
    category: string
    creatorId: string
    members: array
    memberCount: number
    postCount: number
    createdAt: timestamp

posts/
  {postId}/
    title: string
    body: string
    authorId: string
    authorName: string
    authorPhotoURL: string
    communityId: string
    communityName: string
    imageURL: string
    upvotes: number
    commentCount: number
    createdAt: timestamp
    
    upvotes/
      {userId}/
        userId: string
        createdAt: timestamp
    
    comments/
      {commentId}/
        userId: string
        authorName: string
        authorPhotoURL: string
        content: string
        upvotes: number
        createdAt: timestamp
```

## 🎯 Usage Guide

### Creating an Account

1. Navigate to the signup page
2. Enter your email, username, and password, or sign in with Google
3. Complete your profile

### Creating a Community

1. Go to the "Discover" page
2. Click "Create Community"
3. Fill in the name, description, and category
4. Click "Create"

### Creating a Post

1. Join a community
2. Navigate to the community page
3. Click the floating "+" button
4. Enter your post title, body, and optionally upload an image
5. Click "Post"

### Interacting with Posts

- **Upvote**: Click the upvote arrow on any post or comment
- **Comment**: Click on a post to view details and add comments
- **Share**: Use the share button (feature can be extended)

## 🚢 Deployment

### Deploy to Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase:
```bash
firebase init
```
   - Select "Hosting"
   - Choose your Firebase project
   - Set public directory to `dist`
   - Configure as single-page app: Yes
   - Don't overwrite existing files

4. Build and deploy:
```bash
npm run build
firebase deploy
```

## 🔧 Configuration

### Customize Theme

Edit `tailwind.config.js` to customize colors:

```js
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      },
    },
  },
}
```

### Enable Offline Persistence

Firestore offline persistence is already configured. Data will sync when the connection is restored.

## 📝 Future Enhancements

- [ ] Cloud Functions for trending algorithm
- [ ] Push notifications
- [ ] Direct messaging
- [ ] Community moderators
- [ ] Post reactions (beyond upvotes)
- [ ] Search functionality
- [ ] Dark mode
- [ ] Community themes
- [ ] Post scheduling
- [ ] Analytics dashboard

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- React.js Team
- Firebase Team
- TailwindCSS Team
- Framer Motion Team

---

Built with ❤️ using React and Firebase

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
