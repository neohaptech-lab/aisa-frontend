import { useEffect, useState } from 'react';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Typography, theme } from 'antd';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  getStoredToken,
  parseApiError,
  useFirstRunStatus,
  useLogin,
  type CleanApiError,
  type LoginRequest,
} from '../../api';
import aisaLogo from '../../assets/brand/aisa-logo.svg';

function getLoginErrorTitle(error: CleanApiError): string {
  if (error.status === 401 || error.code === 'INVALID_CREDENTIALS') {
    return 'Wrong credentials';
  }
  if (error.status === 423 || error.code === 'ACCOUNT_LOCKED') {
    return 'Account locked';
  }
  return 'Sign in failed';
}

export function LoginPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const hasToken = Boolean(getStoredToken());
  const firstRunQuery = useFirstRunStatus(!hasToken);
  const [showSlowNotice, setShowSlowNotice] = useState(false);

  const isPending = loginMutation.isPending;

  useEffect(() => {
    if (!isPending) {
      return;
    }
    const timer = window.setTimeout(() => {
      setShowSlowNotice(true);
    }, 5000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isPending]);

  if (hasToken) {
    return <Navigate to="/dashboard" replace />;
  }

  if (firstRunQuery.data?.required) {
    return <Navigate to="/setup" replace />;
  }

  const handleFinish = (values: LoginRequest) => {
    setShowSlowNotice(false);
    loginMutation.mutate(values, {
      onSuccess: () => {
        navigate('/dashboard', { replace: true });
      },
      onSettled: () => {
        setShowSlowNotice(false);
      },
    });
  };

  const apiError = loginMutation.isError
    ? parseApiError(loginMutation.error)
    : null;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: token.colorBgLayout,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          borderColor: token.colorBorderSecondary,
        }}
        styles={{ body: { padding: 24 } }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <img
            src={aisaLogo}
            alt="AISA"
            style={{
              height: 40,
              width: 'auto',
              display: 'block',
            }}
          />
          <Typography.Text
            type="secondary"
            style={{ marginTop: 12, fontSize: 14 }}
          >
            Sign in to your account
          </Typography.Text>
        </div>

        {apiError ? (
          <Alert
            type="error"
            showIcon
            title={getLoginErrorTitle(apiError)}
            description={apiError.message}
            style={{ marginBottom: 16 }}
          />
        ) : null}

        <Form<LoginRequest>
          layout="vertical"
          requiredMark={false}
          onFinish={handleFinish}
          autoComplete="on"
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: 'Please enter your username' }]}
            style={{ marginBottom: 16 }}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Enter username"
              autoComplete="username"
              disabled={isPending}
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Please enter your password' }]}
            style={{ marginBottom: 24 }}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter password"
              autoComplete="current-password"
              disabled={isPending}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={isPending}
          >
            Sign in
          </Button>

          {isPending && showSlowNotice ? (
            <Typography.Text
              type="secondary"
              style={{
                display: 'block',
                textAlign: 'center',
                marginTop: 12,
                fontSize: 12,
              }}
            >
              Starting server, please wait...
            </Typography.Text>
          ) : null}
        </Form>
      </Card>
    </div>
  );
}
