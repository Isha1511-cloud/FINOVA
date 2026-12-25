
import { useEffect, useState } from "react";
import { demoPayoutService } from "../../services/index.js";


const getStatusColor = (status) => {
  switch (status) {
    case "created":
      return "bg-slate-500/15 text-slate-400";

    case "pending":
      return "bg-yellow-500/15 text-yellow-400";

    case "processing":
      return "bg-blue-500/15 text-blue-400";

    case "processed":
      return "bg-green-500/15 text-green-400";

    case "failed":
      return "bg-red-500/15 text-red-400";

    default:
      return "bg-gray-500/15 text-gray-400";
  }
};
export default function DemoPayout() {
  const [data, setData] = useState(null);
  const [transfers, setTransfers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const totalTransfers = transfers.length;

const pendingTransfers = transfers.filter(
  (t) => t.status === "pending"
).length;

const processedTransfers = transfers.filter(
  (t) => t.status === "processed"
).length;

const processingTransfers = transfers.filter(
  (t) => t.status === "processing"
).length;

const failedTransfers = transfers.filter(
  (t) => t.status === "failed"
).length;

  const handleStatusChange = async (id, status) => {
  try {
    const result = await demoPayoutService.updateTransferStatus(id, status);

    setTransfers((current) =>
      current.map((transfer) =>
        transfer._id === id
          ? {
    ...transfer,
    status: result.transfer.status,
    statusHistory: result.transfer.statusHistory,
  }
          : transfer
      )
    );
  } catch (error) {
    alert(error.message || "Unable to update demo status.");
  }
};

  useEffect(() => {
    Promise.all([
      demoPayoutService.getStatus(),
      demoPayoutService.getTransfers()
    ])
      .then(([statusData, historyData]) => {
        setData(statusData);
        setTransfers(historyData.transfers || []);
      })
      .catch((err) => {
        setError(err.message || "Unable to load payout information");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading payout information...</p>;

  if (error) {
    return <p className="text-rose-500">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Demo Payout System</h1>
      {/* Payout Summary Cards */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

  <div className="rounded-xl border p-4">
    <p className="text-sm text-slate-500">Total Transfers</p>
    <h2 className="mt-2 text-3xl font-bold">{totalTransfers}</h2>
  </div>

  <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
    <p className="text-sm text-yellow-500">Pending Transfers</p>
    <h2 className="mt-2 text-3xl font-bold text-yellow-400">
      {pendingTransfers}
    </h2>
  </div>

  <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
    <p className="text-sm text-green-500">Processed Transfers</p>
    <h2 className="mt-2 text-3xl font-bold text-green-400">
      {processedTransfers}
    </h2>
  </div>

  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
    <p className="text-sm text-red-500">Failed Transfers</p>
    <h2 className="mt-2 text-3xl font-bold text-red-400">
      {failedTransfers}
    </h2>
  </div>

  <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
  <p className="text-sm text-blue-500">Processing Transfers</p>
  <h2 className="mt-2 text-3xl font-bold text-blue-400">
    {processingTransfers}
  </h2>
</div>

</div>

      <div className="rounded-xl border border-amber-400 bg-amber-50 p-4 dark:bg-amber-500/10">
        <h2 className="font-semibold text-amber-700 dark:text-amber-300">
          Demo Mode Active
        </h2>
        <p className="mt-2 text-sm">{data.message}</p>
      </div>

      <div className="rounded-xl border p-4">
        <p><strong>Provider:</strong> {data.provider}</p>
        <p><strong>Mode:</strong> {data.mode}</p>

        <h3 className="mt-4 font-semibold">
          Supported Payout Statuses
        </h3>

        <ul className="mt-2 list-inside list-disc space-y-1">
          {data.statuses.map((status) => (
            <li key={status}>{status}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border p-4">
        <h2 className="mb-4 text-xl font-bold">
          Transfer History
        </h2>

        <p className="mb-4 text-sm text-slate-500">
          Total Transfers: {transfers.length}
        </p>

        {transfers.length === 0 ? (
          <p>No transfer records found.</p>
        ) : (
          <div className="space-y-3">
            {transfers.map((transfer) => (
              <div
                key={transfer._id}
                className="rounded-lg border p-4"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      {transfer.beneficiaryName}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {transfer.maskedAccountNumber}
                    </p>
                  </div>

                  <p className="font-bold">
                    ₹{transfer.amount}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
  <span>Status:</span>

  <select
    value={transfer.status}
    onChange={(e) =>
      handleStatusChange(transfer._id, e.target.value)
    }
    className={`rounded-lg border p-2 text-sm font-semibold ${getStatusColor(transfer.status)}`}
  >
    <option value="created">Created</option>
    <option value="pending">Pending</option>
    <option value="processing">Processing</option>
    <option value="processed">Processed (Demo)</option>
    <option value="failed">Failed (Demo)</option>
  </select>
</div>

                  <span className="text-slate-500">
                    {new Date(transfer.createdAt).toLocaleString()}
                  </span>
                </div>
                {/* Status Timeline */}
<div className="mt-5 border-t pt-4">
  <h4 className="mb-3 font-semibold">Status Timeline</h4>

  <div className="space-y-3">
    {(transfer.statusHistory || []).map((item, index) => (
      <div key={item._id || index} className="flex gap-3">
        <div className="flex flex-col items-center">
          <span
  className={`h-3 w-3 rounded-full ${getStatusColor(item.status).split(" ")[0]}`}
></span>

          {index !== transfer.statusHistory.length - 1 && (
            <span className="h-8 w-0.5 bg-slate-300"></span>
          )}
        </div>

        <div>
          <p className="font-medium capitalize">{item.status}</p>
          <p className="text-xs text-slate-500">
            {new Date(item.updatedAt).toLocaleString()}
          </p>
        </div>
      </div>
    ))}
  </div>
</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
