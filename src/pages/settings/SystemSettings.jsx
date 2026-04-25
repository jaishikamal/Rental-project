import { useState, useEffect } from 'react'
import { Save, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import PageHeader from '@/components/common/PageHeader'
import { useSettings, useUpdateSettings } from '@/hooks/useSettings'
import usePageTitle from '@/hooks/usePageTitle'

function SettingField({ label, description, children }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {children}
    </div>
  )
}

export default function SystemSettings() {
  usePageTitle('System Settings')

  const { data, isLoading } = useSettings()
  const updateMutation = useUpdateSettings()

  const [form, setForm] = useState({
    company_name: '',
    company_email: '',
    company_phone: '',
    company_address: '',
    currency: 'NPR',
    date_format: 'YYYY-MM-DD',
    timezone: 'Asia/Kathmandu',
    late_fee_percentage: '',
    late_fee_grace_days: '',
    default_lease_duration: '12',
    auto_renew_leases: false,
    require_deposit: true,
    deposit_months: '2',
    email_notifications: true,
    sms_notifications: false,
    maintenance_auto_assign: false,
    payment_reminder_days: '5',
    lease_expiry_reminder_days: '30',
    max_file_upload_mb: '10',
    maintenance_categories: '',
  })

  useEffect(() => {
    if (data?.data ?? data) {
      const settings = data?.data ?? data
      setForm((prev) => ({ ...prev, ...settings }))
    }
  }, [data])

  const handleChange = (key, value) => setForm((p) => ({ ...p, [key]: value }))

  const handleSave = () => {
    updateMutation.mutate(form)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Settings"
        subtitle="Configure application settings and preferences"
        breadcrumbs={[{ label: 'Dashboard', href: '/' }, { label: 'Settings' }]}
      />

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="lease">Lease</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>

        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>Basic details about your organization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="Company Name">
                <Input
                  value={form.company_name}
                  onChange={(e) => handleChange('company_name', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Company Email">
                <Input
                  type="email"
                  value={form.company_email}
                  onChange={(e) => handleChange('company_email', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Company Phone">
                <Input
                  value={form.company_phone}
                  onChange={(e) => handleChange('company_phone', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Company Address">
                <Textarea
                  value={form.company_address}
                  onChange={(e) => handleChange('company_address', e.target.value)}
                  rows={3}
                  disabled={isLoading}
                />
              </SettingField>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial">
          <Card>
            <CardHeader>
              <CardTitle>Financial Settings</CardTitle>
              <CardDescription>Configure currency, late fees, and financial defaults</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="Currency">
                <Select value={form.currency} onValueChange={(v) => handleChange('currency', v)} disabled={isLoading}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NPR">NPR — Nepalese Rupee</SelectItem>
                    <SelectItem value="USD">USD — US Dollar</SelectItem>
                    <SelectItem value="INR">INR — Indian Rupee</SelectItem>
                  </SelectContent>
                </Select>
              </SettingField>
              <SettingField label="Late Fee Percentage" description="Percentage charged on overdue payments">
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  value={form.late_fee_percentage}
                  onChange={(e) => handleChange('late_fee_percentage', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Grace Period (days)" description="Number of days after due date before a late fee is applied">
                <Input
                  type="number"
                  min="0"
                  value={form.late_fee_grace_days}
                  onChange={(e) => handleChange('late_fee_grace_days', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lease">
          <Card>
            <CardHeader>
              <CardTitle>Lease Defaults</CardTitle>
              <CardDescription>Default values for new leases</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="Default Lease Duration (months)">
                <Input
                  type="number"
                  min="1"
                  value={form.default_lease_duration}
                  onChange={(e) => handleChange('default_lease_duration', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Auto-renew Leases">
                <Switch
                  checked={!!form.auto_renew_leases}
                  onCheckedChange={(v) => handleChange('auto_renew_leases', v)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Require Security Deposit">
                <Switch
                  checked={!!form.require_deposit}
                  onCheckedChange={(v) => handleChange('require_deposit', v)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Deposit (months of rent)">
                <Input
                  type="number"
                  min="0"
                  value={form.deposit_months}
                  onChange={(e) => handleChange('deposit_months', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Configure email, SMS, and reminder preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="Email Notifications">
                <Switch
                  checked={!!form.email_notifications}
                  onCheckedChange={(v) => handleChange('email_notifications', v)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="SMS Notifications">
                <Switch
                  checked={!!form.sms_notifications}
                  onCheckedChange={(v) => handleChange('sms_notifications', v)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Payment Reminder (days before due)" description="Send payment reminder this many days before the due date">
                <Input
                  type="number"
                  min="0"
                  value={form.payment_reminder_days}
                  onChange={(e) => handleChange('payment_reminder_days', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Lease Expiry Reminder (days)" description="Notify before lease expires">
                <Input
                  type="number"
                  min="0"
                  value={form.lease_expiry_reminder_days}
                  onChange={(e) => handleChange('lease_expiry_reminder_days', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>System Configuration</CardTitle>
              <CardDescription>General system settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="Date Format">
                <Select value={form.date_format} onValueChange={(v) => handleChange('date_format', v)} disabled={isLoading}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  </SelectContent>
                </Select>
              </SettingField>
              <SettingField label="Timezone">
                <Select value={form.timezone} onValueChange={(v) => handleChange('timezone', v)} disabled={isLoading}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Kathmandu">Asia/Kathmandu (UTC +5:45)</SelectItem>
                    <SelectItem value="Asia/Kolkata">Asia/Kolkata (UTC +5:30)</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                  </SelectContent>
                </Select>
              </SettingField>
              <SettingField label="Max File Upload Size (MB)">
                <Input
                  type="number"
                  min="1"
                  value={form.max_file_upload_mb}
                  onChange={(e) => handleChange('max_file_upload_mb', e.target.value)}
                  disabled={isLoading}
                />
              </SettingField>
              <SettingField label="Auto-assign Maintenance Requests">
                <Switch
                  checked={!!form.maintenance_auto_assign}
                  onCheckedChange={(v) => handleChange('maintenance_auto_assign', v)}
                  disabled={isLoading}
                />
              </SettingField>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending || isLoading}>
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Save className="mr-2 size-4" />
          )}
          Save Settings
        </Button>
      </div>
    </div>
  )
}
