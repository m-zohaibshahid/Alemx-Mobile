export const AdvConfig = {
  createAdv: '/adverts/create-campaign/',
  getCampaigns: '/adverts/campaigns',
  getOneCampaign: '/adverts/campaign/',
  editAdv: '/adverts/campaign/',
  getCampaignStatistics: '/adverts/campaign/statistics/?campaign_id=',
  stopCampaign: '/adverts/stop-campaign/?campaign_id=',
  reportAdv: '/adverts/campaign/report',
  notInterest: '/adverts/campaign/not_interest?post_id=',
  campaignView: '/adverts/campaign/view?post_id='
} as const;
