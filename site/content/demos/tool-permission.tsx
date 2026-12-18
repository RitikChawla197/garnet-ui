"use client"

import * as React from "react"
import { ToolPermission } from "@/components/ui/tool-permission"

export function ToolPermissionDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <ToolPermission
        key={key}
        toolName="repo_ops_cli"
        description="Read repository metadata and optionally run test suites."
        scopes={[
          { id: "read_files", label: "Read source files", access: "read", required: true },
          { id: "run_tests", label: "Execute test runner", access: "exec" },
        ]}
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset prompt</button>
      </div>
    </div>
  )
}

export default ToolPermissionDemo
