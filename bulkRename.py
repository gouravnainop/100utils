import os

def bulk_rename(folder_location, prefix, start_number=1, numbering=True):
    """
    Renames all files in the specified folder with a prefix and optional sequential numbering.
    
    Args:
        folder_location (str): The path to the folder.
        prefix (str): String to prepend to filenames.
        start_number (int): The number to start the sequence from.
        numbering (bool): Whether to append a number to the prefix.
    """
    if not os.path.exists(folder_location):
        print(f"The path {folder_location} does not exist.")
        return 0

    if not os.path.isdir(folder_location):
        print(f"The path {folder_location} is not a directory.")
        return 0

    # Get all items in directory, filtering for files only
    try:
        files = [f for f in os.listdir(folder_location) if os.path.isfile(os.path.join(folder_location, f))]
    except Exception as e:
        print(f"Error listing directory: {e}")
        return 0

    # Sort files to ensure a predictable order
    files.sort()

    total_renamed = 0
    for i, filename in enumerate(files):
        # Extract file extension
        ext = os.path.splitext(filename)[1]
        
        # Construct new name
        if numbering:
            current_num = start_number + i
            new_name = f"{prefix}{current_num}{ext}"
        else:
            new_name = f"{prefix}{filename}"

        old_file = os.path.join(folder_location, filename)
        new_file = os.path.join(folder_location, new_name)

        # Avoid renaming if the name is already the same
        if old_file == new_file:
            continue

        try:
            os.rename(old_file, new_file)
        except Exception as e:
            print(f"Failed to rename '{filename}': {e}")
        else:
            total_renamed += 1
    return total_renamed

if __name__ == "__main__":
    # Example usage (uncomment to test):
    # folder = input("Enter folder path: ")
    # pref = input("Enter prefix: ")
    # num = input("Start numbering from (default 1): ")
    # start = int(num) if num.isdigit() else 1
    # bulk_rename(folder, pref, start, True)
    pass
