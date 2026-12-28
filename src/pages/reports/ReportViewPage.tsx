import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Empty, Skeleton } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import { useReportsList } from '../../api/reports';
import { ReportPage } from './ReportPage';
import { getReportMeta } from './reportCatalog';

export function ReportViewPage() {
  const { reportName } = useParams<{ reportName: string }>();
  const navigate = useNavigate();
  const { data: reportsList, isPending, isError, error, refetch } = useReportsList();

  if (!reportName) {
    return (
      <Card>
        <Empty description="No report selected." />
      </Card>
    );
  }

  if (isPending) {
    return (
      <Card>
        <Skeleton active paragraph={{ rows: 5 }} />
      </Card>
    );
  }

  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        message="Could not load report catalog"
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
    );
  }

  const matched = reportsList?.find((item) => item.name === reportName);
  if (!matched) {
    return (
      <Card>
        <Empty
          description={`Report "${reportName}" is not available on the server.`}
        >
          <Button type="primary" onClick={() => navigate('/reports')}>
            Back to Reports
          </Button>
        </Empty>
      </Card>
    );
  }

  const meta = getReportMeta(matched.name);

  return (
    <ReportPage
      key={matched.name}
      reportName={matched.name}
      title={matched.title}
      meta={meta}
    />
  );
}
