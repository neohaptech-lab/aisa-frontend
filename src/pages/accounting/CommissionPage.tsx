import { useState } from 'react';
import { Tabs, Typography } from 'antd';
import { CommissionStatementTab } from './CommissionStatementTab';
import { SalespersonsTab } from './SalespersonsTab';

type CommissionTabKey = 'rules' | 'statement';

export function CommissionPage() {
  const [activeTab, setActiveTab] = useState<CommissionTabKey>('rules');
  const [selectedSalespersonId, setSelectedSalespersonId] = useState<
    number | undefined
  >();

  const handleOpenStatement = (salespersonId: number) => {
    setSelectedSalespersonId(salespersonId);
    setActiveTab('statement');
  };

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Commission
      </Typography.Title>
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as CommissionTabKey)}
        destroyOnHidden
        items={[
          {
            key: 'rules',
            label: 'Commission rules',
            children: <SalespersonsTab onOpenStatement={handleOpenStatement} />,
          },
          {
            key: 'statement',
            label: 'Commission statement',
            children: (
              <CommissionStatementTab
                selectedSalespersonId={selectedSalespersonId}
                onSalespersonChange={setSelectedSalespersonId}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
