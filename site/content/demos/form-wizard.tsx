"use client"

import { FormWizard } from "@/components/ui/form-wizard"

export function FormWizardDemo() {
  return (
    <div className="demo-center">
      <FormWizard
        storageKey="garnet-demo-wizard-v1"
        initialValues={{ org: "Northstar AI", email: "ops@northstar.dev" }}
        steps={[
          {
            id: "workspace",
            title: "Workspace",
            fields: [{ name: "org", label: "Organization", placeholder: "Northstar AI", required: true }],
          },
          {
            id: "owner",
            title: "Owner",
            fields: [{ name: "email", label: "Work email", type: "email", placeholder: "you@company.com", required: true }],
          },
          {
            id: "confirm",
            title: "Launch",
            description: "Review draft settings and initialize production audit logs.",
          },
        ]}
      />
    </div>
  )
}

export default FormWizardDemo
