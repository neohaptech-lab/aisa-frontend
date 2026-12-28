import { useState } from 'react';
import {
  ArrowLeftOutlined,
  DownloadOutlined,
  InboxOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Space,
  Table,
  Tag,
  Typography,
  Upload,
  message,
  theme,
  type UploadFile,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Link } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import {
  downloadItemImportTemplate,
  useImportItems,
  type ItemImportResponse,
  type ItemImportRowError,
} from '../../api/items';
import { parseBlobApiError } from '../../api/reports';

const errorColumns: ColumnsType<ItemImportRowError> = [
  {
    title: 'Row',
    dataIndex: 'row',
    key: 'row',
    width: 90,
  },
  {
    title: 'Field',
    dataIndex: 'field',
    key: 'field',
    width: 160,
    render: (field: string) => <Tag style={{ margin: 0 }}>{field}</Tag>,
  },
  {
    title: 'Message',
    dataIndex: 'message',
    key: 'message',
  },
];

export function ItemsImportPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<ItemImportResponse | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);

  const importMutation = useImportItems();

  const handleDownloadTemplate = async () => {
    setTemplateError(null);
    setIsDownloadingTemplate(true);
    try {
      await downloadItemImportTemplate();
    } catch (err) {
      const parsed = await parseBlobApiError(err);
      setTemplateError(
        parsed.code === 'NOT_IMPLEMENTED_IN_STUB' || parsed.status === 501
          ? `Template download is not available in the stub server: ${parsed.message}`
          : parsed.message,
      );
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      return;
    }
    setUploadError(null);
    setResult(null);
    try {
      const response = await importMutation.mutateAsync(selectedFile);
      setResult(response);
      messageApi.success(
        `Processed ${response.total_rows} rows (${response.imported} imported)`,
      );
    } catch (err) {
      const parsed = parseApiError(err);
      setUploadError(
        parsed.code === 'NOT_IMPLEMENTED_IN_STUB' || parsed.status === 501
          ? `Import is not available in the stub server: ${parsed.message}`
          : parsed.message,
      );
    }
  };

  return (
    <div>
      {messageContextHolder}

      <div style={{ marginBottom: 16 }}>
        <Link to="/items">
          <Button type="link" icon={<ArrowLeftOutlined />} style={{ padding: 0 }}>
            Back to items
          </Button>
        </Link>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <Typography.Title
          level={2}
          style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
        >
          Import items
        </Typography.Title>

        <Button
          icon={<DownloadOutlined />}
          loading={isDownloadingTemplate}
          onClick={() => {
            void handleDownloadTemplate();
          }}
        >
          Download template
        </Button>
      </div>

      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        {templateError ? (
          <Alert
            type="warning"
            showIcon
            closable
            onClose={() => setTemplateError(null)}
            title="Template download unavailable"
            description={templateError}
          />
        ) : null}

        {uploadError ? (
          <Alert
            type="error"
            showIcon
            title="Import failed"
            description={uploadError}
          />
        ) : null}

        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Upload.Dragger
              maxCount={1}
              accept=".xlsx,.xls,.csv"
              fileList={fileList}
              beforeUpload={(file) => {
                setSelectedFile(file);
                setFileList([file]);
                setResult(null);
                setUploadError(null);
                return false;
              }}
              onRemove={() => {
                setSelectedFile(null);
                setFileList([]);
              }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                Click or drag an Excel (.xlsx) or CSV file to this area
              </p>
              <p className="ant-upload-hint">
                Select one spreadsheet file matching the item import template.
              </p>
            </Upload.Dragger>

            <div>
              <Button
                type="primary"
                icon={<UploadOutlined />}
                disabled={!selectedFile}
                loading={importMutation.isPending}
                onClick={() => {
                  void handleImport();
                }}
              >
                Import items
              </Button>
            </div>
          </Space>
        </Card>

        {result ? (
          <Card
            title="Import summary"
            style={{ borderColor: token.colorBorderSecondary }}
          >
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Descriptions bordered size="small" column={{ xs: 1, sm: 3 }}>
                <Descriptions.Item label="Total rows">
                  {result.total_rows}
                </Descriptions.Item>
                <Descriptions.Item label="Imported">
                  <Tag color="success" style={{ margin: 0 }}>
                    {result.imported}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Errors">
                  <Tag
                    color={result.errors.length > 0 ? 'error' : 'default'}
                    style={{ margin: 0 }}
                  >
                    {result.errors.length}
                  </Tag>
                </Descriptions.Item>
              </Descriptions>

              {result.errors.length > 0 ? (
                <div>
                  <Typography.Title level={5} style={{ margin: '0 0 8px' }}>
                    Row validation errors
                  </Typography.Title>
                  <Table<ItemImportRowError>
                    rowKey={(record, index) =>
                      `${record.row}-${record.field}-${index ?? 0}`
                    }
                    columns={errorColumns}
                    dataSource={result.errors}
                    pagination={false}
                    size="small"
                  />
                </div>
              ) : null}
            </Space>
          </Card>
        ) : null}
      </Space>
    </div>
  );
}
