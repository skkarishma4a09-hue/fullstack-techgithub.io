import React from 'react';
import { SocialProvider, useSocial } from './context/SocialContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { RightSidebar } from './components/RightSidebar';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';

// Modals
import { CreatePostModal } from './components/CreatePostModal';
import { EditProfileModal } from './components/EditProfileModal';
import { FollowListModal } from './components/FollowListModal';
import { LogoutModal } from './components/LogoutModal';
import { StoryViewerModal } from './components/StoryViewerModal';
import { CreateStoryModal } from './components/CreateStoryModal';

// Pages
import { FeedPage } from './pages/FeedPage';
import { ExplorePage } from './pages/ExplorePage';
import { PostDetailsPage } from './pages/PostDetailsPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { MessagesPage } from './pages/MessagesPage';
import { CreatorStudioPage } from './pages/CreatorStudioPage';
import { AuthPages } from './pages/AuthPages';
import { ThankYouPage } from './pages/ThankYouPage';

const MainLayout: React.FC = () => {
  const {
    activePage,
    isCreatePostOpen,
    setIsCreatePostOpen,
    isEditProfileOpen,
    setIsEditProfileOpen
  } = useSocial();

  const renderActivePage = () => {
    switch (activePage) {
      case 'feed':
        return <FeedPage />;
      case 'explore':
        return <ExplorePage />;
      case 'messages':
        return <MessagesPage />;
      case 'analytics':
        return <CreatorStudioPage />;
      case 'post-details':
        return <PostDetailsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'bookmarks':
        return <BookmarksPage />;
      case 'login':
        return <AuthPages initialMode="login" />;
      case 'register':
        return <AuthPages initialMode="register" />;
      case 'thank-you':
        return <ThankYouPage />;
      default:
        return <FeedPage />;
    }
  };

  const isWidePage = activePage === 'messages' || activePage === 'analytics';
  const isDedicatedCenteredPage = activePage === 'login' || activePage === 'register' || activePage === 'thank-you';

  return (
    <div className="min-h-screen bg-neutral-100/70 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans transition-colors duration-200 flex flex-col">
      {/* Toast Feedback */}
      <Toast />

      {/* Top Navbar */}
      <Navbar />

      {/* Main Content Arena */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 pb-20 lg:pb-8">
        {isDedicatedCenteredPage ? (
          <div className="w-full max-w-4xl mx-auto">
            {renderActivePage()}
          </div>
        ) : isWidePage ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Navigation Sidebar (desktop) */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-20">
              <Sidebar />
            </aside>
            {/* Main Center Stream Wide */}
            <main className="col-span-1 lg:col-span-9 min-w-0">
              {renderActivePage()}
            </main>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Navigation Sidebar (desktop) */}
            <aside className="hidden md:block md:col-span-4 lg:col-span-3 sticky top-20">
              <Sidebar />
            </aside>

            {/* Main Center Stream */}
            <main className="col-span-1 md:col-span-8 lg:col-span-6 min-w-0">
              {renderActivePage()}
            </main>

            {/* Right Trending & Recommendations Sidebar (desktop large) */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-20">
              <RightSidebar />
            </aside>
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav />

      {/* Global Modals */}
      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
      />
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />
      <StoryViewerModal />
      <CreateStoryModal />
      <FollowListModal />
      <LogoutModal />
    </div>
  );
};

export default function App() {
  return (
    <SocialProvider>
      <MainLayout />
    </SocialProvider>
  );
}
