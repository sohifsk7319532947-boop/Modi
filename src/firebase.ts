import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  getDocFromServer,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';
import { FacebookPage, Post } from './types';

// Let's determine if this is a real config or placeholder
const isPlaceholder = !firebaseConfig || firebaseConfig.apiKey === 'placeholder-api-key';

let app;
let db: any = null;
let auth: any = null;
let firebaseActive = false;

if (!isPlaceholder) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(app);
    firebaseActive = true;
    console.log("Soccero: Firebase successfully initialized.");
  } catch (err) {
    console.warn("Soccero: Firebase initialization failed, falling back to local simulation:", err);
  }
} else {
  console.log("Soccero: Placeholder Firebase config detected. Running on high-fidelity Local Storage simulation.");
}

// Ensure quick connectivity test as per Firebase Skill guidelines
if (firebaseActive && db) {
  const testConnection = async () => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error("Please check your Firebase configuration.");
      }
    }
  };
  testConnection();
}

// --- MANDATORY FIRESTORE ERROR HANDLER ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || 'anonymous-local',
      email: auth?.currentUser?.email || 'local@test.com',
      emailVerified: auth?.currentUser?.emailVerified || false,
      isAnonymous: auth?.currentUser?.isAnonymous || true,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- SIMULATED / REAL DB BRIDGE INTERFACE ---
// We pre-load default Facebook Pages to make it immediately exciting and operational!
const DEFAULT_PRECONNECT_PAGES: FacebookPage[] = [
  {
    id: '128919012390123',
    name: 'Soccero Official News',
    category: 'Media/News Company',
    accessToken: 'EAAsocceropublisher_news_token_abc123',
    likes: 84320,
    followers: 92100,
    userId: 'default_soccer_user',
    photo: '⚽'
  },
  {
    id: '439201930219302',
    name: 'Joga Bonito FC',
    category: 'Sports Club',
    accessToken: 'EAAsocceropublisher_fc_token_joga999',
    likes: 42100,
    followers: 45000,
    userId: 'default_soccer_user',
    photo: '🏆'
  },
  {
    id: '883902910391031',
    name: 'Soccero Tactical Arena',
    category: 'Athlete/Coach Educational',
    accessToken: 'EAAsocceropublisher_tactics_xyz',
    likes: 19400,
    followers: 24700,
    userId: 'default_soccer_user',
    photo: '📋'
  },
  {
    id: '202930193029112',
    name: 'Soccer Fanatics Hub 🇸🇪 🇧🇷',
    category: 'Community Page',
    accessToken: 'EAAsocceropublisher_fans_abc',
    likes: 153000,
    followers: 185000,
    userId: 'default_soccer_user',
    photo: '📣'
  }
];

// In-Memory fallback cache synced with localStorage
let localPosts: Post[] = [];
let localPages: FacebookPage[] = [];

// Initialize Local Cache
const syncLocalCache = () => {
  const storedPosts = localStorage.getItem('soccero_posts');
  const storedPages = localStorage.getItem('soccero_pages');
  
  if (storedPosts) {
    localPosts = JSON.parse(storedPosts);
  } else {
    localPosts = [
      {
        id: 'post_1',
        caption: '🔥 Massive Matchday! What is your prediction for the champions battle tonight? #UCL #Matchday 🏆',
        images: [],
        pages: ['128919012390123', '202930193029112'],
        scheduledAt: null,
        status: 'published',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
        userId: 'default_soccer_user',
        fbPostIds: {
          '128919012390123': 'post_news_001',
          '202930193029112': 'post_fans_001'
        }
      },
      {
        id: 'post_2',
        caption: '⚽ Tactical break down: Pressing high or solid defensive block? Here is how the top clubs structured their midfields this weekend. Check out our detailed board! 📋✍️',
        images: [],
        pages: ['883902910391031'],
        scheduledAt: new Date(Date.now() + 3600000 * 6).toISOString(), // scheduled in 6 hours
        status: 'scheduled',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        userId: 'default_soccer_user'
      }
    ];
    localStorage.setItem('soccero_posts', JSON.stringify(localPosts));
  }

  if (storedPages) {
    localPages = JSON.parse(storedPages);
  } else {
    localPages = [...DEFAULT_PRECONNECT_PAGES];
    localStorage.setItem('soccero_pages', JSON.stringify(localPages));
  }
};
syncLocalCache();

// Simulated User state for Local Simulation
interface SimulatedUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
let currentSimulatedUser: SimulatedUser | null = {
  uid: 'default_soccer_user',
  email: 'publisher@soccero.io',
  displayName: 'Manager Pro',
  photoURL: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=150&auto=format&fit=crop&q=60'
};

// --- DATA ACCESS OPERATIONS ---

export const dbService = {
  isFirebase: (): boolean => firebaseActive,

  getCurrentUserId: (): string => {
    if (firebaseActive && auth?.currentUser) {
      return auth.currentUser.uid;
    }
    return currentSimulatedUser?.uid || 'guest_user';
  },

  getCurrentUser: () => {
    if (firebaseActive) {
      return auth?.currentUser;
    }
    return currentSimulatedUser;
  },

  // Log in
  loginGoogle: async (): Promise<any> => {
    if (firebaseActive && auth) {
      const provider = new GoogleAuthProvider();
      try {
        const result = await signInWithPopup(auth, provider);
        return result.user;
      } catch (err) {
        console.error("Firebase Login Error:", err);
        throw err;
      }
    } else {
      // Local demo login toggles simulated user
      currentSimulatedUser = {
        uid: 'default_soccer_user',
        email: 'publisher@soccero.io',
        displayName: 'Soccero Coach',
        photoURL: '⚽'
      };
      return currentSimulatedUser;
    }
  },

  // Log out
  logout: async (): Promise<void> => {
    if (firebaseActive && auth) {
      await signOut(auth);
    } else {
      currentSimulatedUser = null;
    }
  },

  // Listen to Auth changes
  subscribeToAuth: (callback: (user: any) => void) => {
    if (firebaseActive && auth) {
      return onAuthStateChanged(auth, (user) => {
        callback(user);
      });
    } else {
      callback(currentSimulatedUser);
      // return small unsubscriber
      return () => {};
    }
  },

  // Fetch Pages
  getPages: async (): Promise<FacebookPage[]> => {
    const userId = dbService.getCurrentUserId();
    if (firebaseActive && db) {
      try {
        const pagesRef = collection(db, 'pages');
        const q = query(pagesRef, where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        const pages: FacebookPage[] = [];
        querySnapshot.forEach((doc) => {
          pages.push({ ...doc.data() as FacebookPage, id: doc.id });
        });
        return pages;
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'pages');
        return [];
      }
    } else {
      // Return filtered posts
      return localPages.filter(p => p.userId === userId);
    }
  },

  // Add Page
  addPage: async (pageData: Omit<FacebookPage, 'userId'>): Promise<FacebookPage> => {
    const userId = dbService.getCurrentUserId();
    const newPage: FacebookPage = {
      ...pageData,
      userId,
      createdAt: new Date().toISOString()
    };

    if (firebaseActive && db) {
      try {
        const pagesRef = collection(db, 'pages');
        await setDoc(doc(pagesRef, newPage.id), {
          ...newPage,
          createdAt: Timestamp.now()
        });
        return newPage;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `pages/${newPage.id}`);
        throw err;
      }
    } else {
      // Simulate save
      const idx = localPages.findIndex(p => p.id === newPage.id);
      if (idx >= 0) {
        localPages[idx] = newPage;
      } else {
        localPages.push(newPage);
      }
      localStorage.setItem('soccero_pages', JSON.stringify(localPages));
      return newPage;
    }
  },

  // Delete Page
  deletePage: async (pageId: string): Promise<void> => {
    if (firebaseActive && db) {
      try {
        await deleteDoc(doc(db, 'pages', pageId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `pages/${pageId}`);
        throw err;
      }
    } else {
      localPages = localPages.filter(p => p.id !== pageId);
      localStorage.setItem('soccero_pages', JSON.stringify(localPages));
    }
  },

  // Fetch Posts
  getPosts: async (): Promise<Post[]> => {
    const userId = dbService.getCurrentUserId();
    if (firebaseActive && db) {
      try {
        const postsRef = collection(db, 'posts');
        const q = query(postsRef, where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        const posts: Post[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          posts.push({
            ...data,
            id: doc.id,
            // Convert timestamp dates nicely if needed
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
          } as Post);
        });
        // Sort descending by date
        return posts.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'posts');
        return [];
      }
    } else {
      return localPosts
        .filter(p => p.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },

  // Add post
  addPost: async (postData: Omit<Post, 'userId' | 'createdAt'>): Promise<Post> => {
    const userId = dbService.getCurrentUserId();
    const newPost: Post = {
      ...postData,
      userId,
      createdAt: new Date().toISOString()
    };

    if (firebaseActive && db) {
      try {
        const postsRef = collection(db, 'posts');
        await setDoc(doc(postsRef, newPost.id), {
          ...newPost,
          createdAt: Timestamp.now()
        });
        return newPost;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `posts/${newPost.id}`);
        throw err;
      }
    } else {
      localPosts.push(newPost);
      localStorage.setItem('soccero_posts', JSON.stringify(localPosts));
      return newPost;
    }
  },

  // Delete post
  deletePost: async (postId: string): Promise<void> => {
    if (firebaseActive && db) {
      try {
        await deleteDoc(doc(db, 'posts', postId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
        throw err;
      }
    } else {
      localPosts = localPosts.filter(p => p.id !== postId);
      localStorage.setItem('soccero_posts', JSON.stringify(localPosts));
    }
  },

  // Refresh pages engagement stats (adds or subtracts followers on refresh just for fun)
  randomizeStats: () => {
    localPages = localPages.map(page => {
      const delta = Math.floor((Math.random() - 0.4) * 10);
      return {
        ...page,
        likes: Math.max(10, page.likes + delta),
        followers: Math.max(10, page.followers + delta + 1)
      };
    });
    localStorage.setItem('soccero_pages', JSON.stringify(localPages));
  }
};
