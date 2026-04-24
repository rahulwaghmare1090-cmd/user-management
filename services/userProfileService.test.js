jest.mock("../config/db");
jest.mock("../utils/cacheHelper");

const db = require("../config/db");
const { getCache, setCache } = require("../utils/cacheHelper");
const { getAllUserProfile } = require("./userProfileService");

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getAllUserProfile", () => {
  test("get data from cache", async () => {
    const cachesData = [{ id: 1, username: "Rahul" }];
    getCache.mockResolvedValue(cachesData);

    const result = await getAllUserProfile();

    expect(result).toEqual(cachesData);
    expect(getCache).toHaveBeenCalledWith("user_profiles");
    expect(db.query).not.toHaveBeenCalled();
    expect(setCache).not.toHaveBeenCalled();
  });
  //  2. CACHE MISS → DB CALL → SET CACHE
  test("should fetch from DB and set cache when cache is empty", async () => {
    getCache.mockResolvedValue(null);

    const dbResult = [
      { user_id: 1, name: "Amit" },
      { user_id: 2, name: "John" },
    ];

    db.query.mockImplementation((sql, callback) => {
      callback(null, dbResult);
    });

    setCache.mockResolvedValue(true);

    const result = await getAllUserProfile();

    expect(result).toEqual(dbResult);
    expect(db.query).toHaveBeenCalled();
    expect(setCache).toHaveBeenCalledWith("user_profiles", dbResult, 60);
  });

  //  3. DB ERROR
  test("should throw error when DB fails", async () => {
    getCache.mockResolvedValue(null);

    db.query.mockImplementation((sql, callback) => {
      callback(new Error("DB error"), null);
    });

    await expect(getAllUserProfile()).rejects.toThrow("Some thing went wrong");
  });
});
