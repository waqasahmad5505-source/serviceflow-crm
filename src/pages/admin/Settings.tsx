import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Badge,
} from "../../components/ui";
import { useAppStore } from "../../store/DataContext";
import toast from "react-hot-toast";
import {
  Building2,
  Palette,
  FileText,
  Calculator,
  DollarSign,
  Clock,
  CalendarDays,
  Settings as SettingsIcon,
  Trash2,
  Plus,
} from "lucide-react";
import { Service, Settings as SettingsType } from "../../types";
import { generateUUID } from "../../lib/uuid";

export default function Settings() {
  const { data, updateData } = useAppStore();
  const [activeTab, setActiveTab] = useState("business");

  // Local state for all settings to allow saving only on submit
  const [settings, setSettings] = useState<SettingsType>(data.settings);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateData({ settings });
      toast.success("Settings Saved Successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof SettingsType, value: any) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleNestedInputChange = (
    parent: keyof SettingsType,
    field: string,
    value: any,
  ) => {
    setSettings((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent] as any),
        [field]: value,
      },
    }));
  };

  const tabs = [
    { id: "business", label: "Business Profile", icon: Building2 },
    { id: "branding", label: "Branding", icon: Palette },
    { id: "invoice", label: "Invoice Settings", icon: FileText },
    { id: "tax", label: "Tax Settings", icon: Calculator },
    { id: "currency", label: "Currency Settings", icon: DollarSign },
    { id: "datetime", label: "Date & Time", icon: Clock },
    { id: "hours", label: "Business Hours", icon: CalendarDays },
    { id: "services", label: "Services", icon: SettingsIcon },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            Settings
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
            Manage all your system preferences and configurations
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm px-6"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="md:col-span-1 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Settings Content */}
        <div className="md:col-span-3 space-y-6">
          {activeTab === "business" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Business Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 bg-neutral-100 dark:bg-neutral-900 rounded-xl flex items-center justify-center overflow-hidden border border-neutral-200 dark:border-neutral-800">
                    {settings.companyLogo ? (
                      <img
                        src={settings.companyLogo}
                        alt="Logo"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-neutral-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Label>Company Logo URL</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={settings.companyLogo}
                        onChange={(e) =>
                          handleInputChange("companyLogo", e.target.value)
                        }
                        placeholder="https://example.com/logo.png"
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Company Name</Label>
                    <Input
                      value={settings.companyName}
                      onChange={(e) =>
                        handleInputChange("companyName", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Owner Name</Label>
                    <Input
                      value={settings.ownerName}
                      onChange={(e) =>
                        handleInputChange("ownerName", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Business Email</Label>
                    <Input
                      type="email"
                      value={settings.businessEmail}
                      onChange={(e) =>
                        handleInputChange("businessEmail", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Business Phone</Label>
                    <Input
                      value={settings.businessPhone}
                      onChange={(e) =>
                        handleInputChange("businessPhone", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Website</Label>
                    <Input
                      value={settings.website}
                      onChange={(e) =>
                        handleInputChange("website", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Street Address</Label>
                    <Input
                      value={settings.streetAddress}
                      onChange={(e) =>
                        handleInputChange("streetAddress", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>City</Label>
                    <Input
                      value={settings.city}
                      onChange={(e) =>
                        handleInputChange("city", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>State / Province</Label>
                    <Input
                      value={settings.state}
                      onChange={(e) =>
                        handleInputChange("state", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>ZIP / Postal Code</Label>
                    <Input
                      value={settings.zipCode}
                      onChange={(e) =>
                        handleInputChange("zipCode", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Country</Label>
                    <Input
                      value={settings.country}
                      onChange={(e) =>
                        handleInputChange("country", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Business License Number (Optional)</Label>
                    <Input
                      value={settings.businessLicense}
                      onChange={(e) =>
                        handleInputChange("businessLicense", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Tax ID (Optional)</Label>
                    <Input
                      value={settings.taxId}
                      onChange={(e) =>
                        handleInputChange("taxId", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "branding" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Branding</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Primary Accent Color</Label>
                  <div className="flex items-center gap-3 mt-1">
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) =>
                        handleInputChange("primaryColor", e.target.value)
                      }
                      className="h-10 w-20 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl cursor-pointer"
                    />
                    <Input
                      value={settings.primaryColor}
                      onChange={(e) =>
                        handleInputChange("primaryColor", e.target.value)
                      }
                      className="flex-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "invoice" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Invoice & Estimate Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Invoice Prefix</Label>
                    <Input
                      value={settings.invoicePrefix}
                      onChange={(e) =>
                        handleInputChange("invoicePrefix", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Estimate Prefix</Label>
                    <Input
                      value={settings.estimatePrefix}
                      onChange={(e) =>
                        handleInputChange("estimatePrefix", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Payment Due Terms</Label>
                    <select
                      value={settings.paymentTerms}
                      onChange={(e) =>
                        handleInputChange("paymentTerms", e.target.value)
                      }
                      className="w-full h-10 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mt-1 transition-all"
                    >
                      <option value="Due on Receipt">Due on Receipt</option>
                      <option value="Net 15">Net 15</option>
                      <option value="Net 30">Net 30</option>
                      <option value="Net 45">Net 45</option>
                      <option value="Net 60">Net 60</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Invoice Default Footer Notes</Label>
                    <textarea
                      value={settings.invoiceFooterText}
                      onChange={(e) =>
                        handleInputChange("invoiceFooterText", e.target.value)
                      }
                      placeholder="Thank you for your business!"
                      className="w-full min-h-[100px] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-white mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "tax" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Tax Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Default Tax Rate (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={settings.defaultTaxRate}
                      onChange={(e) =>
                        handleInputChange("defaultTaxRate", parseFloat(e.target.value) || 0)
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "currency" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Currency Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Currency Code</Label>
                    <Input
                      value={settings.currency}
                      onChange={(e) =>
                        handleInputChange("currency", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Currency Symbol</Label>
                    <Input
                      value={settings.currencySymbol}
                      onChange={(e) =>
                        handleInputChange("currencySymbol", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "datetime" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Date & Time Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Timezone</Label>
                    <Input
                      value={settings.timezone}
                      onChange={(e) =>
                        handleInputChange("timezone", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Date Format</Label>
                    <Input
                      value={settings.dateFormat}
                      onChange={(e) =>
                        handleInputChange("dateFormat", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "hours" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Business Hours</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-neutral-500">Configure your active operational times for calendar snap scheduling.</p>
              </CardContent>
            </Card>
          )}

          {activeTab === "services" && (
            <Card>
              <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle className="text-lg font-bold text-neutral-900 dark:text-white">Services Catalog</CardTitle>
                <Button
                  onClick={() => {
                    const newService: Service = {
                      id: generateUUID(),
                      service_name: "New Service Offered",
                      defaultPrice: 150,
                      description: "Brief service outline",
                      status: "Active",
                      createdAt: new Date().toISOString(),
                    };
                    handleInputChange("services", [
                      ...settings.services,
                      newService,
                    ]);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs py-2"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Service
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {settings.services.length === 0 ? (
                  <p className="text-center py-6 text-neutral-400 text-sm">No operational services saved.</p>
                ) : (
                  settings.services.map((service, index) => (
                    <div
                      key={service.id}
                      className="bg-neutral-50 dark:bg-neutral-950/40 p-4 rounded-xl space-y-3 relative border border-neutral-200 dark:border-neutral-800"
                    >
                      <button
                        onClick={() => {
                          setSettings((prev) => ({
                            ...prev,
                            services: prev.services.filter(
                              (s) => s.id !== service.id,
                            ),
                          }));
                        }}
                        className="absolute top-4 right-4 text-neutral-400 hover:text-red-500 rounded-lg p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-8">
                        <div>
                          <Label>Service Name</Label>
                          <Input
                            value={service.service_name}
                            onChange={(e) => {
                              const newServices = [...settings.services];
                              newServices[index].service_name = e.target.value;
                              handleInputChange("services", newServices);
                            }}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Default Price</Label>
                          <Input
                            type="number"
                            value={service.defaultPrice}
                            onChange={(e) => {
                              const newServices = [...settings.services];
                              newServices[index].defaultPrice =
                                parseFloat(e.target.value) || 0;
                              handleInputChange("services", newServices);
                            }}
                            className="mt-1"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <Label>Description</Label>
                          <Input
                            value={service.description}
                            onChange={(e) => {
                              const newServices = [...settings.services];
                              newServices[index].description = e.target.value;
                              handleInputChange("services", newServices);
                            }}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Status</Label>
                          <select
                            value={service.status}
                            onChange={(e) => {
                              const newServices = [...settings.services];
                              newServices[index].status = e.target.value as
                                | "Active"
                                | "Inactive";
                              handleInputChange("services", newServices);
                            }}
                            className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white rounded-xl p-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}
