const Expense = require("../models/Expense");
const { recordAudit } = require("./userController");

const buildDateRange = ({ period = "ALL", date, month, year }) => {
  if (!period || period === "ALL") return null;

  const baseDate = date ? new Date(`${date}T00:00:00`) : new Date();
  let start;
  let end;

  if (period === "DAY") {
    start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0, 0);
    end = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 23, 59, 59, 999);
  } else if (period === "WEEK") {
    const dayOfWeek = baseDate.getDay(); // 0=Sun..6=Sat
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + diffToMonday, 0, 0, 0, 0);
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59, 999);
  } else if (period === "MONTH") {
    let y = baseDate.getFullYear();
    let m = baseDate.getMonth();
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [yr, mo] = month.split("-").map(Number);
      y = yr;
      m = mo - 1;
    }
    start = new Date(y, m, 1, 0, 0, 0, 0);
    end = new Date(y, m + 1, 0, 23, 59, 59, 999);
  } else if (period === "YEAR") {
    const y = year && /^\d{4}$/.test(String(year)) ? Number(year) : baseDate.getFullYear();
    start = new Date(y, 0, 1, 0, 0, 0, 0);
    end = new Date(y, 11, 31, 23, 59, 59, 999);
  } else {
    return null;
  }

  return { start, end };
};

const getExpenses = async (req, res) => {
  try {
    const { period = "ALL", date, month, year, category } = req.query;
    const filter = {};
    if (category && category !== "ALL") filter.category = category;

    const range = buildDateRange({ period, date, month, year });
    if (range) {
      filter.date = { $gte: range.start, $lte: range.end };
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).limit(300);
    return res.json({ success: true, expenses });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createExpense = async (req, res) => {
  try {
    const { title, category, amount, date, note } = req.body;
    if (!title || amount === undefined || Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Title and a valid non-negative amount are required",
      });
    }

    const expense = await Expense.create({
      title: String(title).trim(),
      category: category || "OTHER",
      amount: Number(amount),
      date: date ? new Date(date) : new Date(),
      note: note || "",
      createdBy: req.user?._id || null,
      createdByName: req.user?.fullName || req.user?.username || "",
    });

    await recordAudit({
      actor: req.user,
      action: "CREATE_EXPENSE",
      targetType: "EXPENSE",
      targetId: expense._id,
      details: { title: expense.title, category: expense.category, amount: expense.amount },
    });

    return res.status(201).json({ success: true, expense });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }
    return res.json({ success: true, deletedId: req.params.id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  buildDateRange,
  getExpenses,
  createExpense,
  deleteExpense,
};
