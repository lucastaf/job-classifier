"use client";

import { Kanban, KanbanBoard, KanbanOverlay } from "@/components/reui/kanban";
import { useEffect, useMemo, useState } from "react";

import { useKanbanControllerGetJobsKanban } from "@/api/generated";
import type { KanbanJob } from "@/api/generated/models";
import { useJobsControllerUpdateJobMutated } from "@/api/mutations/jobs-mutations";
import toast from "react-hot-toast";
import TaskColumn from "./task-column";

export function JobsKanban() {
  const kanbanData = useKanbanControllerGetJobsKanban();
  const { mutateAsync: moveJob } = useJobsControllerUpdateJobMutated();

  const columnsMemo = useMemo<Record<string, KanbanJob[]> | undefined>(() => {
    if (kanbanData.data?.data) {
      const returnValue: Record<string, KanbanJob[]> = {};
      kanbanData.data.data.forEach((kanban) => {
        returnValue[kanban.id] = kanban.jobs;
      });
      return returnValue;
    }
    return undefined;
  }, [kanbanData]);

  const orderedKanban = useMemo(() => {
    if (!kanbanData.data?.data) return [];
    return kanbanData.data.data.sort((a, b) => a.position - b.position);
  }, [kanbanData]);

  const [columns, setColumns] = useState<Record<string, KanbanJob[]>>(
    columnsMemo ?? {},
  );

  useEffect(() => {
    if (columnsMemo) setColumns(columnsMemo);
  }, [columnsMemo]);

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      onValueCommit={async (next, meta) => {
        if (meta.kind !== "item") return;

        const jobId = Number(meta.event.active.id);
        const kanbanStatusId = Number(meta.overContainer);
        try {
          await moveJob({
            jobId: jobId,
            data: {
              kanbanStatusId: kanbanStatusId,
            },
          });
        } catch (error) {
          // Rollback: restaura o estado anterior
          console.error(error);
          setColumns(meta.previousValue);

          toast.error("Error trying to move the job");
        }
      }}
      getItemValue={(item) => String(item.id)}
    >
      <KanbanBoard
        className={`grid auto-rows-fr grid-cols-${orderedKanban.length}`}
      >
        {orderedKanban?.map((column) => {
          if (!columns[column.id]) return;
          return (
            <TaskColumn
              disableReorder={true}
              label={column.columnName}
              key={column.id}
              value={String(column.id)}
              tasks={columns[column.id]}
            />
          );
        })}
      </KanbanBoard>
      <KanbanOverlay className="bg-muted/10 rounded-md border-2 border-dashed" />
    </Kanban>
  );
}
