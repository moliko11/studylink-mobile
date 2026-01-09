import React, { useState } from 'react';
import TopTabs from '../components/Layout/TopTabs';
import { DiscoverTab } from '../types';
import UserProfileModal from '../components/User/UserProfileModal';
import PartnerPanel from '../components/Discover/PartnerPanel';
import GroupPanel from '../components/Discover/GroupPanel';
import AttentionPanel from '../components/Discover/AttentionPanel';
import PlaygroundPanel from '../components/Discover/PlaygroundPanel';

const DiscoverView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DiscoverTab>(DiscoverTab.PARTNER);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const tabs = ['找搭子', '找小组', '关注', '操场'];

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      <TopTabs 
        tabs={tabs} 
        activeTab={activeTab} 
        onTabChange={(index) => setActiveTab(index)} 
      />

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === DiscoverTab.PARTNER && <PartnerPanel onUserClick={setSelectedUserId} />}
        {activeTab === DiscoverTab.GROUP && <GroupPanel />}
        {activeTab === DiscoverTab.ATTENTION && <AttentionPanel />}
        {activeTab === DiscoverTab.PLAYGROUND && <PlaygroundPanel onUserClick={setSelectedUserId} />}
      </div>

      <UserProfileModal 
        userId={selectedUserId} 
        onClose={() => setSelectedUserId(null)} 
      />
    </div>
  );
};

export default DiscoverView;