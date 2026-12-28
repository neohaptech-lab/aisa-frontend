import { useMemo, useState } from 'react';
import {
  ArrowLeftOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PlayCircleOutlined,
  PrinterOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Empty,
  Select,
  Skeleton,
  Space,
  Typography,
  message,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useAccounts } from '../../api/accounts';
import { parseApiError } from '../../api/errors';
import { useItems } from '../../api/items';
import { useParties } from '../../api/parties';
import {
  downloadReportFile,
  parseBlobApiError,
  useRunReport,
  type ReportExportFormat,
  type ReportQueryParams,
} from '../../api/reports';
import { ReportDataView } from './ReportDataView';
import type { ReportCatalogMeta } from './reportCatalog';

interface ReportPageProps {
  reportName: string;
  title: string;
  meta: ReportCatalogMeta;
}

export function ReportPage({ reportName, title, meta }: ReportPageProps) {
  const navigate = useNavigate();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [fromDate, setFromDate] = useState<Dayjs>(() => dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs>(() => dayjs());
  const [asOnDate, setAsOnDate] = useState<Dayjs>(() => dayjs());
  const [accountId, setAccountId] = useState<number | undefined>(undefined);
  const [partyId, setPartyId] = useState<number | undefined>(undefined);
  const [itemId, setItemId] = useState<number | undefined>(undefined);
  const [exportingFormat, setExportingFormat] = useState<ReportExportFormat | null>(
    null,
  );
  const [hasTriggeredRun, setHasTriggeredRun] = useState(meta.autoFetch);

  const accountsQuery = useAccounts(
    { is_postable: true, is_active: true, page_size: 200 },
    meta.entityFilter === 'account',
  );
  const partiesQuery = useParties({
    is_active: true,
    page_size: 200,
  });
  const itemsQuery = useItems({ page_size: 200 });

  const buildParams = (): ReportQueryParams => {
    const params: ReportQueryParams = {};
    if (meta.filterMode === 'date-range') {
      params.from = fromDate.format('YYYY-MM-DD');
      params.to = toDate.format('YYYY-MM-DD');
    } else if (meta.filterMode === 'as-on') {
      params.as_on = asOnDate.format('YYYY-MM-DD');
    }

    if (meta.entityFilter === 'account' && accountId !== undefined) {
      params.account_id = accountId;
    }
    if (meta.entityFilter === 'party' && partyId !== undefined) {
      params.party_id = partyId;
    }
    if (meta.entityFilter === 'item' && itemId !== undefined) {
      params.item_id = itemId;
    }
    return params;
  };

  const [submittedParams, setSubmittedParams] = useState<ReportQueryParams>(() =>
    buildParams(),
  );

  const missingRequiredEntity =
    (meta.entityFilter === 'account' && accountId === undefined) ||
    (meta.entityFilter === 'party' && partyId === undefined) ||
    (meta.entityFilter === 'item' && itemId === undefined);

  const shouldFetch =
    hasTriggeredRun &&
    (!meta.entityFilter ||
      (meta.entityFilter === 'account' && submittedParams.account_id !== undefined) ||
      (meta.entityFilter === 'party' && submittedParams.party_id !== undefined) ||
      (meta.entityFilter === 'item' && submittedParams.item_id !== undefined));

  const { data, isPending, isError, error, refetch, isFetching } = useRunReport(
    reportName,
    submittedParams,
    shouldFetch,
  );

  const accountOptions = useMemo(
    () =>
      (accountsQuery.data?.items ?? []).map((account) => ({
        value: account.id,
        label: `${account.code} - ${account.name}`,
      })),
    [accountsQuery.data],
  );

  const partyOptions = useMemo(
    () =>
      (partiesQuery.data?.items ?? []).map((party) => ({
        value: party.id,
        label: `${party.code} - ${party.name}`,
      })),
    [partiesQuery.data],
  );

  const itemOptions = useMemo(
    () =>
      (itemsQuery.data?.items ?? []).map((item) => ({
        value: item.id,
        label: `${item.code} - ${item.name}`,
      })),
    [itemsQuery.data],
  );

  const handleRun = () => {
    if (missingRequiredEntity) {
      messageApi.warning('Please select a record before running this report.');
      return;
    }
    setSubmittedParams(buildParams());
    setHasTriggeredRun(true);
    if (shouldFetch) {
      void refetch();
    }
  };

  const handleExport = async (format: ReportExportFormat) => {
    setExportingFormat(format);
    try {
      await downloadReportFile(reportName, format, buildParams());
    } catch (err) {
      const parsed = await parseBlobApiError(err);
      if (parsed.status === 501 || parsed.code === 'NOT_IMPLEMENTED_IN_STUB') {
        messageApi.info(
          `${format.toUpperCase()} export is not yet available in the stub backend. You can use Print instead.`,
        );
      } else {
        messageApi.error(parsed.message);
      }
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div>
      {messageContextHolder}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <Space align="center" size={12}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/reports')}
          >
            Reports
          </Button>
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              {title}
            </Typography.Title>
            <Typography.Text type="secondary">
              {meta.description}
            </Typography.Text>
          </div>
        </Space>

        <Space wrap>
          <Button
            icon={<PrinterOutlined />}
            onClick={() => window.print()}
          >
            Print
          </Button>
          <Button
            icon={<FileExcelOutlined />}
            loading={exportingFormat === 'xlsx'}
            disabled={missingRequiredEntity}
            onClick={() => void handleExport('xlsx')}
          >
            Excel
          </Button>
          <Button
            icon={<FilePdfOutlined />}
            loading={exportingFormat === 'pdf'}
            disabled={missingRequiredEntity}
            onClick={() => void handleExport('pdf')}
          >
            PDF
          </Button>
        </Space>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap size={12} style={{ width: '100%', justifyContent: 'space-between' }}>
          <Space wrap size={12}>
            {meta.entityFilter === 'account' && (
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Select account"
                style={{ width: 280 }}
                loading={accountsQuery.isPending}
                value={accountId}
                options={accountOptions}
                onChange={(val: number) => setAccountId(val)}
              />
            )}

            {meta.entityFilter === 'party' && (
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Select party"
                style={{ width: 280 }}
                loading={partiesQuery.isPending}
                value={partyId}
                options={partyOptions}
                onChange={(val: number) => setPartyId(val)}
              />
            )}

            {meta.entityFilter === 'item' && (
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Select item"
                style={{ width: 280 }}
                loading={itemsQuery.isPending}
                value={itemId}
                options={itemOptions}
                onChange={(val: number) => setItemId(val)}
              />
            )}

            {meta.filterMode === 'date-range' && (
              <>
                <DatePicker
                  format="DD-MMM-YYYY"
                  value={fromDate}
                  allowClear={false}
                  placeholder="From date"
                  onChange={(val) => {
                    if (val) {
                      setFromDate(val);
                    }
                  }}
                />
                <DatePicker
                  format="DD-MMM-YYYY"
                  value={toDate}
                  allowClear={false}
                  placeholder="To date"
                  onChange={(val) => {
                    if (val) {
                      setToDate(val);
                    }
                  }}
                />
              </>
            )}

            {meta.filterMode === 'as-on' && (
              <DatePicker
                format="DD-MMM-YYYY"
                value={asOnDate}
                allowClear={false}
                placeholder="As on date"
                onChange={(val) => {
                  if (val) {
                    setAsOnDate(val);
                  }
                }}
              />
            )}
          </Space>

          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            loading={shouldFetch && isFetching}
            onClick={handleRun}
          >
            Run report
          </Button>
        </Space>
      </Card>

      {!shouldFetch ? (
        <Card>
          <Empty description="Select a record and click Run report to view results." />
        </Card>
      ) : isPending ? (
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError ? (
        <Alert
          type="error"
          showIcon
          message="Could not load report"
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
      ) : !data ? (
        <Card>
          <Empty description="No report data available." />
        </Card>
      ) : (
        <ReportDataView report={data} />
      )}
    </div>
  );
}
