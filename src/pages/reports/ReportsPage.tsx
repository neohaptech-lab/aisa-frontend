import { useMemo } from 'react';
import { BarChartOutlined, ReloadOutlined, RightOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Skeleton,
  Space,
  Typography,
  theme,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import { useReportsList, type ReportListItem } from '../../api/reports';
import {
  REPORT_CATEGORY_ORDER,
  getReportMeta,
  type ReportCategory,
} from './reportCatalog';

interface GroupedReportItem extends ReportListItem {
  description: string;
}

export function ReportsPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const { data, isPending, isError, error, refetch } = useReportsList();

  const groupedReports = useMemo(() => {
    const groups = new Map<ReportCategory, GroupedReportItem[]>();
    for (const category of REPORT_CATEGORY_ORDER) {
      groups.set(category, []);
    }

    for (const item of data ?? []) {
      const meta = getReportMeta(item.name);
      const list = groups.get(meta.category) ?? [];
      list.push({
        ...item,
        description: meta.description,
      });
      groups.set(meta.category, list);
    }

    return REPORT_CATEGORY_ORDER.map((category) => ({
      category,
      items: groups.get(category) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [data]);

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Reports
        </Typography.Title>
        <Typography.Text type="secondary">
          Financial statements, ledgers, cash books, stock, and sales/purchase summaries.
        </Typography.Text>
      </div>

      {isPending ? (
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError ? (
        <Alert
          type="error"
          showIcon
          message="Could not load reports"
          description={parseApiError(error).message}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          }
        />
      ) : groupedReports.length === 0 ? (
        <Card>
          <Empty description="No reports available." />
        </Card>
      ) : (
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
          {groupedReports.map((group) => (
            <div key={group.category}>
              <Typography.Title level={4} style={{ marginBottom: 12 }}>
                {group.category}
              </Typography.Title>
              <Row gutter={[16, 16]}>
                {group.items.map((item) => (
                  <Col key={item.name} xs={24} sm={12} lg={8}>
                    <Card
                      hoverable
                      size="small"
                      onClick={() => navigate(`/reports/${item.name}`)}
                      style={{ height: '100%' }}
                    >
                      <Space
                        align="start"
                        style={{
                          width: '100%',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Space align="start" size={12}>
                          <BarChartOutlined
                            style={{
                              fontSize: 18,
                              color: token.colorPrimary,
                              marginTop: 2,
                            }}
                          />
                          <div>
                            <Typography.Text strong>
                              {item.title}
                            </Typography.Text>
                            <div>
                              <Typography.Text
                                type="secondary"
                                style={{ fontSize: 12 }}
                              >
                                {item.description}
                              </Typography.Text>
                            </div>
                          </div>
                        </Space>
                        <RightOutlined
                          style={{
                            fontSize: 12,
                            color: token.colorTextTertiary,
                            marginTop: 4,
                          }}
                        />
                      </Space>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </Space>
      )}
    </div>
  );
}
