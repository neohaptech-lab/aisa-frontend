import type { ThemeConfig } from 'antd';

export const aisaTheme: ThemeConfig = {
  token: {
    colorPrimary: '#1E3A5F',
    colorInfo: '#1E3A5F',
    colorSuccess: '#15803D',
    colorWarning: '#B45309',
    colorError: '#B91C1C',
    colorLink: '#1E3A5F',
    colorTextBase: '#0F172A',
    colorText: '#334155',
    colorTextSecondary: '#64748B',
    colorBgLayout: '#F8FAFC',
    colorBorder: '#CBD5E1',
    colorBorderSecondary: '#E2E8F0',
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif",
    fontSize: 14,
    borderRadius: 6,
    borderRadiusLG: 8,
    controlHeight: 36,
    boxShadow: 'none',
  },
  components: {
    Layout: {
      siderBg: '#FFFFFF',
      headerBg: '#FFFFFF',
      headerHeight: 56,
      headerPadding: '0 24px',
      bodyBg: '#F8FAFC',
    },
    Menu: {
      itemBg: '#FFFFFF',
      itemSelectedBg: '#E8EEF5',
      itemSelectedColor: '#1E3A5F',
      itemHoverBg: '#F1F5F9',
      itemHeight: 40,
    },
    Table: {
      headerBg: '#F1F5F9',
      headerColor: '#475569',
      rowHoverBg: '#EEF3F8',
      cellFontSize: 13,
      cellPaddingBlock: 10,
      cellPaddingBlockSM: 8,
    },
    Card: {
      paddingLG: 16,
      headerFontSize: 14,
    },
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
      fontWeight: 500,
    },
    Tag: {
      defaultBg: '#F1F5F9',
      defaultColor: '#475569',
    },
  },
};
