import { Link } from "react-router";
import { Trash2Icon } from "lucide-react";
import { formatDate, dynamicProgress, getStartedAt, setStartedAt, isBatchComplete } from "../lib/utils";
import { useEffect, useState } from "react";
import api from "../lib/axios"
import toast from "react-hot-toast";

const BatchCard = ({ batch, setBatch }) => {
    const handleDelete = async (e, id) => {
        e.preventDefault();

        if(!window.confirm("Are you sure you want to delete this batch?")) return;

        try {
            await api.delete(`/batch/${id}`)
            setBatch((prev) => prev.filter(batch => batch._id !== id)); //get rid of the deleted one
            toast.success("Deleted Successfully")
            
        } catch (error) {
            console.log("Error in handleDelete", error)
            toast.error("Failed to delete")
        }
    }

  const outputCount = batch.outputCount ?? batch.numberOfOutputs ?? 1;
  const [startedAt, setStartedAtState] = useState(() => getStartedAt(batch._id));
  const [progress, setProgress] = useState(() => dynamicProgress({ startTime: getStartedAt(batch._id) || null, numberOfOutputs: outputCount }));

  useEffect(() => {
    const startTime = startedAt || null;
    setProgress(dynamicProgress({ startTime, numberOfOutputs: outputCount }));
    const id = setInterval(() => {
      setProgress(dynamicProgress({ startTime, numberOfOutputs: outputCount }));
    }, 1000);
    return () => clearInterval(id);
  }, [batch, startedAt, outputCount]);

  const handleStart = (e) => {
    e.preventDefault();
    const now = Date.now();
    setStartedAt(batch._id, now);
    setStartedAtState(new Date(now).toISOString());
    toast.success("Batch started");
  };

  return (
    <Link
      to={`/batch/${batch._id}`}
      className="card bg-base-100 hover:shadow-lg transition-all duration-200 border-t-4 border-solid border-[#00FF9D]"
    >
      <div className="card-body">
        <h3 className="card-title text-base-content">{batch.title}</h3>
        <p className="text-base-content/70 line-clamp-3">{batch.content}</p>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="text-sm">
            <span className="text-base-content/50">Seed Type:</span>{" "}
            <span className="font-medium">{batch.seedType}</span>
          </div>
          <div className="text-sm">
            <span className="text-base-content/50">Outputs:</span>{" "}
            <span className="font-medium">{outputCount}</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="w-full bg-gray-200 h-2 rounded overflow-hidden">
            <div
              className="bg-primary h-2 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-xs text-base-content/60 mt-1">{progress}% complete</div>
        </div>
          <div className="card-actions justify-between items-center mt-4">
          <span className="text-sm text-base-content/50">
            {formatDate(new Date(batch.createdAt))}
          </span>
          <div className="flex items-center gap-1">
            {!startedAt ? (
              <button className="btn btn-sm btn-success" onClick={handleStart}>Start</button>
            ) : (
              <span className="badge badge-success">
                {isBatchComplete({ startTime: startedAt, numberOfOutputs: outputCount }) ? "Complete" : "Started"}
              </span>
            )}
            <button 
              className="btn btn-ghost btn-xs text-error" 
              onClick={(e) => handleDelete(e, batch._id)}
              disabled={!!startedAt && !isBatchComplete({ startTime: startedAt, numberOfOutputs: outputCount })}
            >
              <Trash2Icon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BatchCard;
