import { createdJobsHistoryStorage } from "@/utils/storage";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Button } from "../ui/button";
import { BriefcaseBusiness, ClipboardList, MonitorCog } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export function JobsHistory() {
  const { data } = useStorage(createdJobsHistoryStorage);

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Links</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((job) => (
            <TableRow className="text-left">
              <TableCell>{job.title}</TableCell>
              <TableCell>{job.companyName}</TableCell>
              <TableCell>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      onClick={() =>
                        window.open(
                          job.jobLink,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }
                      size={"icon-sm"}
                    >
                      <BriefcaseBusiness />{" "}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Job Link</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      onClick={() =>
                        window.open(
                          `${import.meta.env.VITE_FRONTEND_URL}/jobs/${job.id}`,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }
                      size={"icon-sm"}
                    >
                      <MonitorCog />{" "}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Panel View</TooltipContent>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
