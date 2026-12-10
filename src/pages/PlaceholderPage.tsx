import { Card, Typography, theme } from 'antd';

interface PlaceholderPageProps {
  title: string;
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  const { token } = theme.useToken();

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        {title}
      </Typography.Title>

      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Typography.Text type="secondary">Coming soon</Typography.Text>
      </Card>
    </div>
  );
}
