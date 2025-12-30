/**
 * Hàm cốt lõi: Di chuyển một phần tử trong mảng từ vị trí nguồn đến vị trí đích.
 *
 * @param arr Mảng chứa phần tử cần di chuyển.
 * @param fromIndex Index (chỉ mục) hiện tại của phần tử.
 * @param toIndex Index (chỉ mục) đích mà phần tử sẽ được di chuyển đến.
 * @returns Mảng mới đã được sắp xếp lại.
 */
function moveElement<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  // Tạo bản sao của mảng
  const newArr = [...arr];

  // Đảm bảo index hợp lệ
  if (
    fromIndex < 0 ||
    fromIndex >= arr.length ||
    toIndex < 0 ||
    toIndex >= arr.length
  ) {
    return arr;
  }

  // Cắt phần tử khỏi vị trí cũ
  const [element] = newArr.splice(fromIndex, 1);

  // Chèn phần tử vào vị trí mới
  newArr.splice(toIndex, 0, element);

  return newArr;
}

/**
 * Di chuyển một phần tử LÊN TRƯỚC (index giảm) 1 vị trí.
 *
 * @param arr Mảng chứa phần tử cần di chuyển.
 * @param fromIndex Index (chỉ mục) hiện tại của phần tử.
 * @returns Mảng mới với phần tử được di chuyển lên 1 vị trí, hoặc mảng gốc nếu ở đầu.
 */
export function moveElementUp<T>(arr: T[], fromIndex: number): T[] {
  // 1. Kiểm tra xem có thể di chuyển lên không (nếu index là 0 thì không thể)
  if (fromIndex <= 0) {
    console.warn('Cannot move element up, already at the beginning.');
    return arr; // Trả về mảng gốc
  }

  // 2. Vị trí đích là 1 index trước vị trí hiện tại
  const toIndex = fromIndex - 1;

  // 3. Thực hiện di chuyển
  return moveElement(arr, fromIndex, toIndex);
}

/**
 * Di chuyển một phần tử XUỐNG SAU (index tăng) 1 vị trí.
 *
 * @param arr Mảng chứa phần tử cần di chuyển.
 * @param fromIndex Index (chỉ mục) hiện tại của phần tử.
 * @returns Mảng mới với phần tử được di chuyển xuống 1 vị trí, hoặc mảng gốc nếu ở cuối.
 */
export function moveElementDown<T>(arr: T[], fromIndex: number): T[] {
  // 1. Kiểm tra xem có thể di chuyển xuống không (nếu là phần tử cuối cùng thì không thể)
  if (fromIndex >= arr.length - 1) {
    console.warn('Cannot move element down, already at the end.');
    return arr; // Trả về mảng gốc
  }

  // 2. Vị trí đích là 1 index sau vị trí hiện tại
  const toIndex = fromIndex + 1;

  // 3. Thực hiện di chuyển
  return moveElement(arr, fromIndex, toIndex);
}

/**
 * Cập nhật một phần tử trong mảng dựa trên Index (chỉ mục) của nó.
 *
 * @param arr Mảng gốc.
 * @param index Index của phần tử cần cập nhật.
 * @param newValue Giá trị MỚI của phần tử.
 * @returns Mảng mới đã được cập nhật.
 */
export function updateElementByIndex<T>(
  arr: T[],
  index: number,
  newValue: T
): T[] {
  // Kiểm tra Index hợp lệ
  if (index < 0 || index >= arr.length) {
    console.warn(`Invalid index: ${index}. Array length: ${arr.length}`);
    return arr;
  }

  // Sử dụng map để tạo mảng mới, chỉ thay đổi phần tử tại index chỉ định
  return arr.map((item, i) => {
    return i === index ? newValue : item;
  });
}

/**
 * Xóa một phần tử trong mảng dựa trên Index (chỉ mục) của nó.
 *
 * @param arr Mảng gốc.
 * @param index Index của phần tử cần xóa.
 * @returns Mảng mới đã loại bỏ phần tử.
 */
export function deleteElementByIndex<T>(arr: T[], index: number): T[] {
  // Kiểm tra Index hợp lệ
  if (index < 0 || index >= arr.length) {
    console.warn(`Invalid index: ${index}. Element not deleted.`);
    return arr;
  }

  // Sử dụng slice() để lấy các phần tử trước và sau index, sau đó nối (concat) chúng lại
  return [...arr.slice(0, index), ...arr.slice(index + 1)];

  // (Hoặc có thể dùng filter: arr.filter((_, i) => i !== index);)
}
